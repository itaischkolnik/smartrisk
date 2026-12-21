// Shared types for the in-app assessment analysis pipeline (replaces the Make.com scenario).

export type SectionData = Record<string, Record<string, any>>;

/** One accounting year, as read from a P&L PDF or entered by an admin. All amounts in ILS. */
export interface YearData {
  /** Calendar year, null when unknown */
  year: number | null;
  income: number; // total income excl. VAT (main income section)
  additionalIncome: number;
  costOfGoods: number;
  adminExpenses: number; // admin & general, excluding salaries
  salaries: number; // employee salaries
  ownerSalary: number;
  /** Bottom-line profit as printed in the report (negative = loss). null when not available */
  reportedProfit: number | null;
  /** Months covered by the document (12 = full year). Averages and trends scale partial years to 12 months. */
  months?: number;
}

export interface YearRow extends YearData {
  totalIncomes: number; // income + additionalIncome
  costOfGoodsPct: number;
  grossProfit: number;
  grossProfitPct: number;
  totalProfit: number; // grossProfit - admin - salaries
}

export interface Trends {
  income: string;
  costOfGoods: string;
  grossProfit: string;
  admin: string;
  totalProfit: string;
}

export interface Narrative {
  businessDescription: string;
  positives: string[];
  missingOrRisky: string[];
  ownerSalaryIncludedInProfit: boolean;
  paymentDelayMonths: number | null;
}

export interface ReportData {
  serialNumber: string;
  createdAt: string;
  businessInfo: string;
  /** Plain label/value fields that come straight from the form */
  fields: Record<string, string>;
  swot: { strengths: string; weaknesses: string; opportunities: string; threats: string };
  profitability: {
    askedPrice: number | null;
    annualIncome: number | null;
    roiMonths: number | null;
    businessProfit: number | null;
    ownerSalaries: number | null;
    generalGain: number | null;
  };
  /** null when no financial documents / admin data exist (the table is then replaced by a note) */
  years: YearRow[] | null;
  workingCapital: string;
  summary: { positives: string[]; missing: string[]; ownerSalaryNote: boolean };
  trends: Trends | null;
  /** True when the numbers came from AI reading of uploaded PDFs (should be reviewed by a human) */
  fromDocuments: boolean;
}

/** Admin-entered financials (same shape the old admin_financial_data used) */
export interface AdminFinancialInput {
  years: Array<{
    year: number | null;
    income: number;
    additionalIncome?: number;
    costOfGoods: number;
    adminExpenses: number;
    salaries: number;
    ownerSalary?: number;
    reportedProfit?: number | null;
  }>;
}
