// Pure helpers shared by server and client. Catalogue data lives in the database.

export const DELIVERY_THRESHOLD = 799;
export const DELIVERY_FEE = 60;

export function deliveryFor(subtotal) {
  if (subtotal <= 0) return 0;
  return subtotal >= DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
}

export function inr(amount) {
  return '\u20b9' + Number(amount).toLocaleString('en-IN');
}
