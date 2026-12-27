import {notFound, redirect} from "next/navigation";
import {App} from "../../src/StoreApp";
import {member, memberProduct} from "../../src/member";

const pages = new Set(["", "food", "drinks", "stores", "find-a-store", "app", "faq",
  "privacy", "terms", "accessibility", "about", "about-crays"]);
const destinations = new Map([
  ["offers",member.shop], ["shop",member.shop], ["cart",member.cart], ["checkout",member.cart],
  ["orders",member.payments], ["receipts",member.payments], ["support",member.support],
  ["contact-us",member.support], ["store-feedback",member.support]
]);

export default async function Page({params}: {params: Promise<{slug?: string[]}>}) {
  const {slug = []} = await params;
  if (slug.length === 2 && slug[0] === "shop") {
    const href = memberProduct(slug[1]);
    if (href) redirect(href);
  }
  if (slug.length > 1) notFound();
  const path = slug[0] ?? "";
  const target = destinations.get(path);
  if (target) redirect(target);
  if (!pages.has(path)) notFound();
  return <App/>;
}
