import { SectionData } from './types';

const yn = (v: any) => (v === 'yes' ? 'כן' : v === 'no' ? 'לא' : v);

const BUSINESS_TYPES: Record<string, string> = {
  retail: 'קמעונאות', restaurant: 'מסעדנות', service: 'שירותים',
  manufacturing: 'ייצור', tech: 'טכנולוגיה', other: 'אחר',
};
const BUSINESS_STRUCTURES: Record<string, string> = {
  sole_proprietorship: 'עוסק מורשה', partnership: 'שותפות',
  limited_company: 'חברה בע״מ', public_company: 'חברה ציבורית', other: 'אחר',
};

const isEmpty = (v: any) =>
  v === null || v === undefined || (typeof v === 'string' && v.trim() === '') || (Array.isArray(v) && v.length === 0);

/** Converts raw form sections to the Hebrew display values the report uses. Same rules as the old webhook route. */
export function normalizeSections(rows: Array<{ section: string; data: any }>): SectionData {
  const s: SectionData = {};
  for (const r of rows) s[r.section] = { ...(r.data || {}) };

  const b = s.business_details;
  if (b) {
    if (BUSINESS_TYPES[b.business_type]) b.business_type = BUSINESS_TYPES[b.business_type];
    if (BUSINESS_STRUCTURES[b.business_structure]) b.business_structure = BUSINESS_STRUCTURES[b.business_structure];
    for (const k of ['has_rental_property', 'has_renewal_option', 'seller_offers_support', 'is_franchise']) {
      if (b[k]) b[k] = yn(b[k]);
    }
    if (Array.isArray(b.licenses_permits)) {
      b.licenses_permits = Array.from(new Set(b.licenses_permits.filter(Boolean))).join(', ');
    }
  }
  const f = s.financial_data;
  if (f) {
    if (f.is_inventory_included_in_price) f.is_inventory_included_in_price = yn(f.is_inventory_included_in_price);
    if (f.has_legal_claims) f.has_legal_claims = yn(f.has_legal_claims);
    if (isEmpty(f.inventory_value_in_price)) f.inventory_value_in_price = 0;
  }

  for (const key of Object.keys(s)) {
    for (const [k, v] of Object.entries(s[key])) if (isEmpty(v)) s[key][k] = 'מידע חסר';
  }
  return s;
}

/** Israeli mobile -> WhatsApp chat id ("0501234567" / "+972501234567" -> "972501234567@c.us") */
export function toWhatsAppChatId(phone: string | undefined | null): string | null {
  if (!phone) return null;
  let d = String(phone).replace(/\D/g, '');
  if (d.startsWith('00')) d = d.slice(2);
  if (d.startsWith('972')) d = d.slice(3);
  d = d.replace(/^0/, '');
  if (d.length < 8 || d.length > 9) return null;
  return `972${d}@c.us`;
}
