import Anthropic from '@anthropic-ai/sdk';
import { Narrative, YearData } from './types';
import { num } from './compute';

export const MODEL = process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-5';

let client: Anthropic | null = null;
function getClient(): Anthropic {
  if (!process.env.ANTHROPIC_API_KEY) throw new Error('ANTHROPIC_API_KEY is not configured');
  if (!client) client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY, maxRetries: 2, timeout: 120_000 });
  return client;
}

async function fileBlock(url: string, mime: string): Promise<any> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Cannot download file (${res.status})`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length > 30 * 1024 * 1024) throw new Error('File too large (max 30MB)');
  const data = buf.toString('base64');
  if (mime.startsWith('image/')) {
    return { type: 'image', source: { type: 'base64', media_type: mime, data } };
  }
  return { type: 'document', source: { type: 'base64', media_type: 'application/pdf', data } };
}

async function callTool<T>(opts: {
  system: string;
  content: any[];
  tool: { name: string; description: string; input_schema: any };
  maxTokens?: number;
}): Promise<T> {
  const res = (await getClient().messages.create({
    model: MODEL,
    max_tokens: opts.maxTokens ?? 2000,
    system: `${opts.system}\n\nYou MUST answer by calling the \"${opts.tool.name}\" tool exactly once. Do not write any other text.`,
    tools: [opts.tool as any],
    messages: [{ role: 'user', content: opts.content as any }],
  } as any)) as Anthropic.Message;
  const block = res.content.find((b: any) => b.type === 'tool_use') as any;
  if (!block) throw new Error('Model returned no structured result');
  return block.input as T;
}

// ---------- P&L extraction ----------

const PNL_SYSTEM = `You are a precise data-extraction assistant that reads Hebrew accounting documents: profit & loss reports (דוח רווח והפסד) and trial balances (מאזן בוחן). Extract figures exactly as printed. Rules:
- All amounts are in ILS. Return plain numbers: no commas, no currency, round decimals to whole numbers.
- Expenses are returned as POSITIVE numbers even if printed in parentheses. Only profit may be negative (a loss).
- Ignore ID-like numbers (9-digit company/ID numbers, numbers beside the business/owner name).
- If the report shows several year columns (current and previous year), use the CURRENT (latest) year column only.
- If a figure does not appear in the document, return 0. Never guess or invent numbers.`;

const PNL_PROMPT = `Extract from this Hebrew financial report:
1. report_year: the accounting year of the report (e.g. 2023), or 0 if not stated.
2. total_income: the total of the main income section ("הכנסות"): the LAST monetary number of that section, just before the next section heading. Exclude the separate "הכנסות נוספות" line.
3. additional_income: the amount under "הכנסות נוספות", or 0.
4. cost_of_goods: cost of goods sold ("עלות המכר" / "עלות המכירות" / "עלות ההכנסות" / "קניות" / "חומרים"): prefer the group total line ("סה\\"כ לקבוצה"); otherwise the section's last total.
5. admin_expenses: administrative & general expenses ("הוצאות הנהלה וכלליות" / "הוצאות מנהליות") section total MINUS any salary rows ("שכר עבודה", "משכורות", "שכר") that sit inside that section.
6. salaries: total salary expense ("הוצ משכורות ונלוות" / "הוצאות שכר" / "שכר עבודה ונלוות") for employees, from the bottom-most number of that section. 0 if there is no such section.
7. business_profit: the business profit or loss from the final summary line ("סה\\"כ לדו\\"ח" or equivalent), negative for a loss.
Also report confidence (0-100) and short notes in English about anything unclear.`;

export interface PnlResult {
  data: YearData;
  confidence: number;
  notes: string;
}

export async function extractPnl(url: string, mime: string): Promise<PnlResult> {
  const block = await fileBlock(url, mime);
  const r = await callTool<any>({
    system: PNL_SYSTEM,
    content: [block, { type: 'text', text: PNL_PROMPT }],
    tool: {
      name: 'record_financials',
      description: 'Record the figures read from the financial report',
      input_schema: {
        type: 'object',
        properties: {
          report_year: { type: 'integer' },
          total_income: { type: 'number' },
          additional_income: { type: 'number' },
          cost_of_goods: { type: 'number' },
          admin_expenses: { type: 'number' },
          salaries: { type: 'number' },
          business_profit: { type: 'number' },
          confidence: { type: 'number' },
          notes: { type: 'string' },
        },
        required: [
          'report_year', 'total_income', 'additional_income', 'cost_of_goods',
          'admin_expenses', 'salaries', 'business_profit', 'confidence', 'notes',
        ],
      },
    },
  });
  return {
    data: {
      year: r.report_year > 1990 ? Math.round(r.report_year) : null,
      income: num(r.total_income),
      additionalIncome: num(r.additional_income),
      costOfGoods: Math.abs(num(r.cost_of_goods)),
      adminExpenses: Math.abs(num(r.admin_expenses)),
      salaries: Math.abs(num(r.salaries)),
      ownerSalary: 0,
      reportedProfit: num(r.business_profit),
    },
    confidence: num(r.confidence),
    notes: String(r.notes || ''),
  };
}

// ---------- Form 126 / payroll: owner salary ----------

export async function extractOwnerSalary(url: string, mime: string, ownerName: string): Promise<number> {
  const block = await fileBlock(url, mime);
  const r = await callTool<any>({
    system:
      'You read Hebrew payroll reports (דוח משכורות / טופס 126). Find the row of the requested employee and return the salary figure. Return 0 if the employee is not found. Never guess.',
    content: [
      block,
      {
        type: 'text',
        text: `Employee name: "${ownerName}". All words of the name must appear in the row (any order; ignore rows containing only the family name). Return the figure from the column "סה\\"כ משכורת נטו" (net salary; or the closest equivalent such as "נטו לתשלום"/"שכר נטו"), using only numbers inside this employee's row, not the next employee's. Also say whether the report period is monthly or annual (טופס 126 is annual; a monthly payslip summary is monthly).`,
      },
    ],
    tool: {
      name: 'record_owner_salary',
      description: 'Record the owner salary found in the payroll report',
      input_schema: {
        type: 'object',
        properties: {
          net_salary: { type: 'number' },
          period: { type: 'string', enum: ['monthly', 'annual'] },
        },
        required: ['net_salary', 'period'],
      },
    },
    maxTokens: 500,
  });
  const v = Math.abs(num(r.net_salary));
  return Math.round(r.period === 'monthly' ? v * 12 : v);
}

// ---------- Narrative: description, summary, payment delay ----------

const NARRATIVE_SYSTEM = `You are a professional financial analyst assisting someone who is considering buying a business. You write ONLY in proper Hebrew, without grammar mistakes, concise and structured. Use only the real information given; never invent details. Do not use asterisks or dashes as bullets in any text.`;

export async function writeNarrative(input: {
  sections: Record<string, any>;
  yearsSummary: any;
}): Promise<Narrative> {
  const prompt = `נתוני השאלון והמסמכים של רוכש פוטנציאלי לעסק:

${JSON.stringify(input.sections, null, 2)}

נתוני דוחות רווח והפסד (ש"ח, אם קיימים):
${JSON.stringify(input.yearsSummary, null, 2)}

הכן:
1. business_description: תיאור קצר בעברית של העסק עצמו בלבד (לא של הקונה): מה העסק עושה, כמה שנים הוא פועל (לפי תאריך ההקמה), ומה החוזקות שלו. רק מהמידע שניתן. לדוגמה: "פיצריה, עובדת עד השעות הקטנות של הלילה, 7 ימים בשבוע."
2. positives: ממצאים חיוביים שנתמכים בבירור בנתונים (הכנסות חזקות, צמיחה, רווחיות, שקיפות, הוצאות נמוכות וכו').
3. missing_or_risky: נתונים חסרים, לא ברורים או מדאיגים שעלולים להשפיע על ניתוח הסיכון או להפוך את ההערכה ללא שלמה.
4. owner_salary_included_in_profit: true אם נראה שרווח העסק כולל את משכורת הבעלים.
5. payment_delay_months: מספר חודשי העיכוב בגביית כספים מלקוחות לפי תנאי התשלום (מזומן/מיידי = 1, שוטף+30 = 2, שוטף+60 = 3, שוטף+45 = 2.5, חצי מיידי וחצי שוטף+30 = 1.5 וכן הלאה). null אם אין מידע.

אל תסתמך על ניחושים; הערות על חוסרים ועל סיכונים הן עניין של בדיקת נאותות, לא פסק דין על העסק.`;
  const r = await callTool<any>({
    system: NARRATIVE_SYSTEM,
    content: [{ type: 'text', text: prompt }],
    tool: {
      name: 'record_narrative',
      description: 'Record the Hebrew narrative parts of the report',
      input_schema: {
        type: 'object',
        properties: {
          business_description: { type: 'string' },
          positives: { type: 'array', items: { type: 'string' } },
          missing_or_risky: { type: 'array', items: { type: 'string' } },
          owner_salary_included_in_profit: { type: 'boolean' },
          payment_delay_months: { type: ['number', 'null'] },
        },
        required: ['business_description', 'positives', 'missing_or_risky', 'owner_salary_included_in_profit', 'payment_delay_months'],
      },
    },
    maxTokens: 3000,
  });
  return {
    businessDescription: String(r.business_description || ''),
    positives: (r.positives || []).map(String),
    missingOrRisky: (r.missing_or_risky || []).map(String),
    ownerSalaryIncludedInProfit: !!r.owner_salary_included_in_profit,
    paymentDelayMonths: typeof r.payment_delay_months === 'number' ? r.payment_delay_months : null,
  };
}
