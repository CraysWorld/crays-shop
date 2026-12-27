// Canonical views only. Member resolves the customer's session and active order.
const origin = "https://member.crays.world";
export const member = Object.freeze({
  shop: origin + "/#/personal/shop",
  cart: origin + "/personal/club#cart",
  payments: origin + "/personal/club#payments",
  support: origin + "/personal/club#support",
  coffee: origin + "/#/personal/coffee",
});
export function memberProduct(sku: string) {
  return /^CRAYS-RETAIL-[A-Z0-9-]{1,100}$/.test(sku) ? member.shop + "/" + sku : null;
}
