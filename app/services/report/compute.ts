import { Trends, YearData, YearRow } from './types';

export const num = (v: any): number => {
  if (typeof v === 'number') return isFinite(v) ? v : 0;
  if (typeof v !== 'string') return 0;
  const n = parseFloat(v.replace(/[^\d.\-]/g, ''));
  return isFinite(n) ? n : 0;
};

const round = (n: number) => Math.round(n);
const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);

/** Factor that turns a partial-period figure into a full-year equivalent */
const ann = (r: { months?: number }) => (r.months && r.months > 0 && r.months < 12 ? 12 / r.months : 1);

export function buildRows(years: YearData[]): YearRow[] {
  return years.map((y) => {
    const totalIncomes = y.income + y.additionalIncome;
    const grossProfit = totalIncomes - y.costOfGoods;
    const totalProfit = grossProfit - y.adminExpenses - y.salaries;
    return {
      ...y,
      totalIncomes,
      grossProfit,
      totalProfit,
      costOfGoodsPct: totalIncomes ? round((y.costOfGoods / totalIncomes) * 100) : 0,
      grossProfitPct: totalIncomes ? round((grossProfit / totalIncomes) * 100) : 0,
    };
  });
}

/**
 * Make sure the three P&L years are consecutive. The AI sometimes reads the same year twice, so
 * (like the old route did) trust years found in file names, then fall back to maxYear-2..maxYear.
 */
export function fixSequentialYears(years: Array<{ year: number | null; fileName?: string }>): Array<number | null> {
  const found = years.map((y) => {
    const m = y.fileName?.match(/20\d{2}/);
    return m ? Number(m[0]) : y.year;
  });
  if (found.length < 2) return found;
  const valid = found.filter((y): y is number => !!y);
  const consecutive =
    valid.length === found.length && found.every((y, i) => i === 0 || (y as number) === (found[i - 1] as number) + 1);
  if (consecutive) return found;
  const maxYear = Math.max(...valid, new Date().getFullYear());
  return found.map((_, i) => maxYear - (found.length - 1 - i));
}

type Dir = 'up' | 'down' | 'flat';
function direction(values: number[]): Dir {
  if (values.length < 2) return 'flat';
  const first = values[0];
  const last = values[values.length - 1];
  const base = Math.abs(first) || Math.abs(last) || 1;
  const change = (last - first) / base;
  if (change > 0.03) return 'up';
  if (change < -0.03) return 'down';
  return 'flat';
}

export function computeTrends(rows: YearRow[]): Trends | null {
  if (rows.length < 2) return null;
  const pick = (f: (r: YearRow) => number) => direction(rows.map((r) => f(r) * ann(r)));
  const t = (d: Dir, subject: string, stable: string) =>
    d === 'up' ? `${subject} במגמת עלייה` : d === 'down' ? `${subject} במגמת ירידה` : `${subject} ${stable}`;
  return {
    income: t(pick((r) => r.income), 'הכנסות העסק', 'יציבות'),
    costOfGoods: t(pick((r) => r.costOfGoods), 'עלות המכר בעסק', 'יציבה'),
    grossProfit: t(pick((r) => r.grossProfit), 'הרווח הגולמי בעסק', 'יציב'),
    admin: t(pick((r) => r.adminExpenses), 'הוצאות מנהליות בעסק', 'יציבות'),
    totalProfit: t(pick((r) => r.totalProfit), 'הרווח הכולל בעסק', 'יציב'),
  };
}

export function computeProfitability(opts: {
  rows: YearRow[] | null;
  askedPrice: number;
  ownerSalary: number;
  formAnnualRevenue: number;
  formBusinessProfit: number;
}) {
  const { rows, askedPrice, ownerSalary, formAnnualRevenue, formBusinessProfit } = opts;
  let annualIncome: number | null;
  let businessProfit: number | null;
  if (rows && rows.length) {
    annualIncome = round(avg(rows.map((r) => r.income * ann(r))));
    businessProfit = round(avg(rows.map((r) => (r.reportedProfit !== null ? r.reportedProfit : r.totalProfit) * ann(r))));
  } else {
    annualIncome = formAnnualRevenue || null;
    businessProfit = formBusinessProfit || null;
  }
  const generalGain = businessProfit !== null ? businessProfit + ownerSalary : null;
  // Payback period in months = price / annual total profit * 12
  const roiMonths = generalGain && generalGain > 0 && askedPrice > 0 ? round((askedPrice / generalGain) * 12) : null;
  return {
    askedPrice: askedPrice || null,
    annualIncome,
    roiMonths,
    businessProfit,
    ownerSalaries: ownerSalary || 0,
    generalGain,
  };
}

const MONTH_WORDS: Record<string, string> = { '1': 'בחודש אחד', '2': 'בחודשיים', '3': 'בשלושה חודשים' };

/** "60,000 ₪ בחודשיים" — monthly expenses x months of payment delay */
export function workingCapitalText(delayMonths: number | null, monthlyExpenses: number): string {
  if (delayMonths === null || !isFinite(delayMonths) || delayMonths <= 0) return 'מידע חסר';
  const amount = round(monthlyExpenses * delayMonths);
  const key = String(delayMonths);
  const months = MONTH_WORDS[key] ?? `ב-${delayMonths} חודשים`;
  return `${amount.toLocaleString('he-IL')} ₪ ${months}`;
}

export const fmt = (n: number | null | undefined): string =>
  n === null || n === undefined || !isFinite(n) ? '—' : Math.round(n).toLocaleString('he-IL');

/** Deterministic reading of common Israeli payment terms; returns null when the text is not a clear pattern. */
export function parseDelayMonths(text: string): number | null {
  if (!text || text === 'מידע חסר') return null;
  const t = text.replace(/\s+/g, ' ');
  const m = t.match(/שוטף\s*\+?\s*(\d{1,3})/);
  if (m) {
    const months = 1 + Number(m[1]) / 30;
    // "half cash, half net+N" style
    if (/חצי|50%|מחצית/.test(t) && /מזומן|מיידי|מיד/.test(t)) return 1 + (Number(m[1]) / 30) / 2;
    return months;
  }
  if (/^(מזומן|תשלום במקום|מיידי|מיד)/.test(t.trim())) return 1;
  return null;
}
