import React from 'react';
import path from 'path';
import { Document, Page, Text, View, StyleSheet, Font, renderToBuffer } from '@react-pdf/renderer';
import { ReportData } from './types';
import { fmt } from './compute';

const fontDir = path.join(process.cwd(), 'public', 'fonts');
Font.register({
  family: 'Heebo',
  fonts: [
    { src: path.join(fontDir, 'Heebo_400Regular.ttf'), fontWeight: 400 },
    { src: path.join(fontDir, 'Heebo_700Bold.ttf'), fontWeight: 700 },
  ],
});
Font.registerHyphenationCallback((w) => [w]);

const C = { ink: '#1f2937', muted: '#6b7280', line: '#d1d5db', head: '#1e3a8a', soft: '#eff6ff', green: '#16a34a', red: '#dc2626', amber: '#d97706' };

const s = StyleSheet.create({
  page: { fontFamily: 'Heebo', fontSize: 10, color: C.ink, padding: 36, paddingBottom: 48, direction: 'rtl' } as any,
  title: { fontSize: 22, fontWeight: 700, color: C.head, textAlign: 'center' },
  sub: { fontSize: 10, color: C.muted, textAlign: 'center', marginTop: 2, marginBottom: 14 },
  h2: { fontSize: 13, fontWeight: 700, color: C.head, textAlign: 'right', marginTop: 14, marginBottom: 6, borderBottomWidth: 1, borderBottomColor: C.line, paddingBottom: 3 },
  p: { textAlign: 'right', lineHeight: 1.5 },
  row: { flexDirection: 'row-reverse' },
  cell: { flex: 1, padding: 5, borderWidth: 0.5, borderColor: C.line, textAlign: 'center' },
  cellH: { flex: 1, padding: 5, borderWidth: 0.5, borderColor: C.line, textAlign: 'center', fontWeight: 700, backgroundColor: C.soft },
  label: { fontSize: 8.5, color: C.muted, textAlign: 'center' },
  value: { textAlign: 'center', fontWeight: 700, marginTop: 1 },
  bulletRow: { flexDirection: 'row-reverse', marginBottom: 4, alignItems: 'flex-start' },
  dot: { width: 7, height: 7, borderRadius: 4, marginLeft: 6, marginTop: 4 },
  bulletText: { flex: 1, textAlign: 'right', lineHeight: 1.45 },
  disclaimer: { fontSize: 8.5, color: C.muted, textAlign: 'right', lineHeight: 1.45, marginBottom: 8 },
  footer: { position: 'absolute', bottom: 20, left: 36, right: 36, fontSize: 8, color: C.muted, textAlign: 'center' },
});

const Grid = ({ items }: { items: Array<[string, string]> }) => {
  const rows: Array<Array<[string, string]>> = [];
  for (let i = 0; i < items.length; i += 3) rows.push(items.slice(i, i + 3));
  return (
    <View>
      {rows.map((r, i) => (
        <View key={i} style={s.row} wrap={false}>
          {[0, 1, 2].map((j) => (
            <View key={j} style={s.cell}>
              {r[j] && (
                <>
                  <Text style={s.label}>{r[j][0]}</Text>
                  <Text style={s.value}>{r[j][1] || '—'}</Text>
                </>
              )}
            </View>
          ))}
        </View>
      ))}
    </View>
  );
};

const Bullet = ({ text, color }: { text: string; color: string }) => (
  <View style={s.bulletRow} wrap={false}>
    <View style={[s.dot, { backgroundColor: color }]} />
    <Text style={s.bulletText}>{text}</Text>
  </View>
);

/** Trend sentence with the direction word coloured: ירידה red, עלייה green. */
const TrendLine = ({ text }: { text: string }) => {
  const m = text.match(/^(.*?)(ירידה|עלייה)$/);
  if (!m) return <Text style={[s.p, { marginBottom: 4 }]}>{text}</Text>;
  // Two separate Text nodes in an RTL row: nested coloured spans are mis-ordered by react-pdf's bidi handling.
  return (
    <View style={[s.row, { marginBottom: 4 }]}>
      <Text style={s.p}>{m[1].trimEnd()}</Text>
      <Text style={[s.p, { marginRight: 3, color: m[2] === 'ירידה' ? C.red : C.green, fontWeight: 700 }]}>{m[2]}</Text>
    </View>
  );
};

const money = (n: number | null) => (n === null ? '—' : `₪ ${fmt(n)}`);

function ReportDocument({ r }: { r: ReportData }) {
  const f = r.fields;
  const yearCols = r.years || [];
  const colLabel = (i: number) => String(yearCols[i]?.year ?? `שנה ${i + 1}`);
  const tableRows: Array<[string, (y: ReportData['years'] extends infer T ? any : never) => string, boolean?]> = [
    ['סך הכנסות (ללא מע"מ)', (y) => money(y.income)],
    ['הכנסות נוספות', (y) => money(y.additionalIncome)],
    ['סך הכנסות', (y) => money(y.totalIncomes), true],
    ['עלות המכר', (y) => money(y.costOfGoods)],
    ['עלות המכר (באחוזים)', (y) => `${y.costOfGoodsPct}%`],
    ['רווח גולמי', (y) => money(y.grossProfit), true],
    ['רווח גולמי (באחוזים)', (y) => `${y.grossProfitPct}%`],
    ['הוצאות מנהליות', (y) => money(y.adminExpenses)],
    ['משכורות', (y) => money(y.salaries)],
    ['משכורות בעלים', (y) => money(y.ownerSalary)],
    ['רווח כולל של העסק', (y) => money(y.totalProfit), true],
  ];
  const p = r.profitability;

  return (
    <Document title={`פרופיל פיננסי - ${f['שם העסק'] || ''}`} language="he">
      <Page size="A4" style={s.page}>
        <Text style={s.title}>פרופיל פיננסי לעסק</Text>
        <Text style={s.sub}>דו"ח מספר: {r.serialNumber}  |  {r.createdAt}</Text>

        <Text style={s.h2}>תיאור העסק</Text>
        <Text style={s.p}>{r.businessInfo || '—'}</Text>
        <View style={{ marginTop: 8 }}>
          <Grid items={[['סוג העסק', f['סוג העסק']], ['שם העסק', f['שם העסק']], ['סטטוס משפטי', f['סטטוס משפטי']]]} />
        </View>

        <Text style={s.h2}>פרטי העסק</Text>
        <Grid
          items={[
            ['כתובת העסק', f['כתובת העסק']], ['עיר', f['עיר']], ['איש קשר', f['איש קשר']],
            ['תאריך הקמה', f['תאריך הקמה']], ['מס\' עובדים', f['מס\' עובדים']], ['שטח העסק (מ"ר)', f['שטח העסק']],
            ['ימים ושעות פתיחה', f['ימים ושעות פתיחה']], ['האם הנדל"ן בשכירות?', f['האם הנדל"ן בשכירות']], ['מועד סיום השכירות', f['מועד סיום השכירות']],
            ['קיימת אופציה לחידוש', f['קיימת אופציה לחידוש']], ['תקופת האופציה לחידוש', f['תקופת האופציה לחידוש']], ['שכר דירה חודשי', f['שכר דירה חודשי']],
            ['עלות פיקדון שכר דירה', f['עלות פיקדון שכר דירה']],
          ]}
        />

        <Text style={s.h2}>נתונים נוספים לגבי העסק</Text>
        <Grid
          items={[
            ['רישיונות ואישורים', f['רישיונות ואישורים']], ['כולל מלאי', f['כולל מלאי']], ['שווי המלאי', f['שווי המלאי']],
            ['ערך ריהוט מטלטלין וציוד', f['ערך ריהוט מטלטלין וציוד']], ['הון חוזר נדרש', r.workingCapital],
            ['התחייבויות העסק עדכניות', 'יש לבחון אם יש לעסק התחייבויות עתידיות כגון שוטף פלוס ופריסות תשלומים'],
            ['תביעות קיימות', f['תביעות קיימות']], ['סיבת המכירה', f['סיבת המכירה']], ['ניתן להעביר למיקום אחר', f['ניתן להעביר למיקום אחר']],
            ['תמיכה מצד בעל העסק', f['תמיכה מצד בעל העסק']], ['זמן תמיכת בעל העסק', f['זמן תמיכת בעל העסק']], ['זכיינות', f['זכיינות']],
          ]}
        />

        <View wrap={false}>
        <Text style={s.h2}>ניתוח SWOT</Text>
        <View style={s.row}>
          <View style={s.cellH}><Text>חסרונות / חולשות Weaknesses</Text></View>
          <View style={s.cellH}><Text>יתרונות Strengths</Text></View>
        </View>
        <View style={s.row} wrap={false}>
          <View style={s.cell}><Text style={s.p}>{r.swot.weaknesses}</Text></View>
          <View style={s.cell}><Text style={s.p}>{r.swot.strengths}</Text></View>
        </View>
        <View style={s.row} wrap={false}>
          <View style={s.cellH}><Text>איומים Threats</Text></View>
          <View style={s.cellH}><Text>הזדמנויות Opportunities</Text></View>
        </View>
        <View style={s.row} wrap={false}>
          <View style={s.cell}><Text style={s.p}>{r.swot.threats}</Text></View>
          <View style={s.cell}><Text style={s.p}>{r.swot.opportunities}</Text></View>
        </View>
        </View>

        <Text style={s.h2} break>ניתוח רווחיות</Text>
        {([
          ['מחיר מבוקש', money(p.askedPrice)],
          ['מחזור שנתי (ממוצע)', money(p.annualIncome)],
          ['החזר השקעה (ROI)', p.roiMonths !== null ? `תוך ${p.roiMonths} חודשים` : '—'],
          ['רווח העסק (ממוצע)', money(p.businessProfit)],
          ['משכורות בעלים', money(p.ownerSalaries)],
          ['רווח כולל', money(p.generalGain)],
        ] as Array<[string, string]>).map(([k, v]) => (
          <View key={k} style={s.row} wrap={false}>
            <View style={[s.cell, { textAlign: 'right' }]}><Text style={{ textAlign: 'right' }}>{k}</Text></View>
            <View style={s.cell}><Text style={{ fontWeight: 700 }}>{v}</Text></View>
          </View>
        ))}

        <Text style={s.h2}>דו"ח רווח והפסד ₪</Text>
        {r.years ? (
          <View>
            <View style={s.row}>
              <View style={[s.cellH, { flex: 1.6 }]}><Text> </Text></View>
              {yearCols.map((_, i) => (
                <View key={i} style={s.cellH}><Text>{colLabel(i)}</Text></View>
              ))}
            </View>
            {tableRows.map(([label, get, bold], i) => (
              <View key={i} style={s.row} wrap={false}>
                <View style={[s.cell, { flex: 1.6 }]}><Text style={{ textAlign: 'right', fontWeight: bold ? 700 : 400 }}>{label}</Text></View>
                {yearCols.map((y, j) => (
                  <View key={j} style={s.cell}><Text style={{ fontWeight: bold ? 700 : 400 }}>{get(y)}</Text></View>
                ))}
              </View>
            ))}
          </View>
        ) : (
          <Text style={s.p}>לא התקבלו דוחות רווח והפסד, ולכן לא ניתן להציג פירוט שנתי. הנתונים בניתוח הרווחיות מבוססים על הערכות שהוזנו בשאלון.</Text>
        )}

        <Text style={s.h2} break>סיכום ניתוח סיכון</Text>
        <Text style={s.disclaimer}>
          הבהרה: הממצאים וההערות המוצגים אינם מהווים חוות דעת על טיבו של העסק, אלא מטרתם להצביע על נקודות שראוי לבחון במסגרת בדיקת נאותות. ברוב המקרים קיימים הסברים לגיטימיים מטעם המוכר למצב הקיים, וההערות אינן מלמדות בהכרח על כשל מהותי בעסק.
        </Text>
        {r.summary.positives.length > 0 && <Text style={[s.p, { fontWeight: 700, marginBottom: 4 }]}>ממצאים חיוביים</Text>}
        {r.summary.positives.map((t, i) => <Bullet key={i} text={t} color={C.green} />)}
        {r.summary.missing.length > 0 && <Text style={[s.p, { fontWeight: 700, marginTop: 8, marginBottom: 4 }]}>נתונים חסרים או מסוכנים</Text>}
        {r.summary.missing.map((t, i) => <Bullet key={i} text={t} color={C.red} />)}
        {r.summary.ownerSalaryNote && (
          <View style={{ marginTop: 8 }}>
            <Bullet text="שימו לב כי הרווח של העסק כולל את משכורת הבעלים!" color={C.amber} />
          </View>
        )}

        {r.trends && (
          <View>
            <Text style={s.h2}>מגמות</Text>
            {[r.trends.income, r.trends.costOfGoods, r.trends.grossProfit, r.trends.admin, r.trends.totalProfit].map((t, i) => (
              <TrendLine key={i} text={t} />
            ))}
          </View>
        )}

        <Text style={s.footer} fixed render={({ pageNumber, totalPages }) => `SmartRisk  •  עמוד ${pageNumber} מתוך ${totalPages}`} />
      </Page>
    </Document>
  );
}

export async function renderReportPdf(report: ReportData): Promise<Buffer> {
  return renderToBuffer(<ReportDocument r={report} />);
}
