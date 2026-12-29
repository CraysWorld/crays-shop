import {notFound, redirect} from "next/navigation";
import {StorePage} from "../../src/StorePage";
import {member, memberProduct, type ProductQuery} from "../../src/member";

const pages = new Set(["", "food", "drinks", "stores", "find-a-store", "app", "faq",
  "orders","retail","cart","checkout","offers","shop","imprint","contact","returns","delivery","privacy", "terms", "accessibility", "about", "about-crays"]);
const destinations = new Map([
  ["receipts",member.receipts], ["support",member.support],
  ["contact-us",member.support], ["store-feedback",member.support]
]);

export async function generateMetadata({params}: {params:Promise<{slug?:string[]}>}) {
  const page=(await params).slug?.[0];
  const titles:Record<string,string>={orders:"My purchases",cart:"My cart",checkout:"Checkout",shop:"Food and drinks",offers:"Food and drinks",retail:"Food and drinks",imprint:"Imprint",privacy:"Privacy",terms:"Shopping terms",contact:"Contact",returns:"Changes, cancellations & refunds",delivery:"Pickup & delivery",accessibility:"Accessibility",stores:"Find a store",faq:"Shopping help",about:"About",food:"Food",drinks:"Drinks"};
  return page && Object.hasOwn(titles,page) ? {title:titles[page]+" | Crays Store"} : {};
}

export default async function Page({params, searchParams}: {params: Promise<{slug?: string[]}>; searchParams: Promise<ProductQuery>}) {
  const {slug = []} = await params;
  if (slug.length === 2 && slug[0] === "shop") {
    const href = memberProduct(slug[1], await searchParams);
    if (href) redirect(href);
  }
  if (slug.length > 1) notFound();
  const path = slug[0] ?? "";
  const target = destinations.get(path);
  if (target) redirect(target);
  if (!pages.has(path)) notFound();
  return <StorePage/>;
}
