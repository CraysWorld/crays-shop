import {retailView} from './shop-return.mjs';

// Canonical views only. Member resolves the customer's session and active order.
// Preview is the default even when the build environment is empty.
// The branch never accepts a destination from a query string or a Host header.
const origin = "https://preview.d1n8ngocz28abe.amplifyapp.com";
export const member = Object.freeze({
  login: origin + "/auth/login",
  signup: origin + "/auth/login?screen_hint=signup",
  team: origin + "/work/auth/login",
  shop: "/retail",
  cart: "/cart",
  orders: "/orders",
  receipts: origin + "/personal/club#payments",
  support: origin + "/personal/club#support",
});
export type ProductQuery = { section?: string | string[]; method?: string | string[] };

export function memberProduct(sku: string, query: ProductQuery = {}) {
  if (!/^CRAYS-(?:RETAIL|COFFEE)-[A-Z0-9-]{1,100}$/.test(sku)) return null;
  const section = typeof query.section === "string" ? query.section : null;
  const delivery = Array.isArray(query.method)
    ? query.method.includes("delivery")
    : query.method === "delivery";
  return retailView(sku, section, delivery);
}
