// Canonical views only. Member resolves the customer's session and active order.
// Preview is the default even when the build environment is empty.
// The branch never accepts a destination from a query string or a Host header.
const origin = "https://preview.d1n8ngocz28abe.amplifyapp.com";
export const member = Object.freeze({
  login: origin + "/auth/login",
  signup: origin + "/auth/login?screen_hint=signup",
  team: origin + "/work/auth/login",
  shop: origin + "/#/personal/shop",
  cart: origin + "/personal/club#cart",
  payments: origin + "/personal/club#payments",
  support: origin + "/personal/club#support",
  coffee: origin + "/#/personal/coffee",
});
export function memberProduct(sku: string) {
  return /^CRAYS-RETAIL-[A-Z0-9-]{1,100}$/.test(sku) ? member.shop + "/" + sku : null;
}
