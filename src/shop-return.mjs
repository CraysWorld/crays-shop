// Rebuild a view only. Login never carries a quantity, price, address or command.
export function shopReturnView({pathname,search,hash}) {
  if (pathname==='/orders' && hash==='#drafts') return '/orders#drafts';
  if (["/orders","/stores","/find-a-store","/cart","/checkout"].includes(pathname)) return pathname;
  if (pathname === "/food" || pathname === "/drinks") {
    const delivery = new URLSearchParams(search).getAll("method").includes("delivery");
    return retailView(null, pathname.slice(1), delivery);
  }
  if (!["/retail","/shop","/offers"].includes(pathname)) return "/retail";
  const input = new URLSearchParams(search);
  const selected = new URLSearchParams();
  for (const [key,allowed] of [
    ["product", /^CRAYS-(?:RETAIL|COFFEE)-[A-Z0-9-]{1,100}$/],
    ["section", /^(food|drinks|coffee)$/],
    ["method", /^delivery$/],
  ]) {
    const values = input.getAll(key);
    if (key === "method" && values.includes("delivery")) selected.set(key,"delivery");
    else if (values.length === 1 && allowed.test(values[0])) selected.set(key,values[0]);
  }
  return selected.size ? "/retail?" + selected.toString() : "/retail";
}

export function retailView(product,section,delivery) {
  const params = new URLSearchParams();
  if (product) params.set("product",product);
  if (section) params.set("section",section);
  if (delivery) params.set("method","delivery");
  return shopReturnView({pathname:"/retail",search:params.toString()});
}

const coffee = new Set(["Seasonals","Signatures","Classics","Soft Drinks","Products"]);
const drinks = new Set(["Cold-pressed juice","Sports drinks","Energy shots","Water","Frozen drinks","Iced tea","Fountain drinks","Energy drinks"]);
export function inSection(category,section) {
  if(section==="coffee")return coffee.has(category);
  if(coffee.has(category))return section!=="food";
  return section === "drinks" ? drinks.has(category) : section !== "food" || !drinks.has(category);
}

// A browsing preference only. Never transfer order details to another page.
const browsePaths = new Set(["/food","/drinks","/retail","/shop","/offers"]);
const browseTargets = new Set(["/food","/drinks","/retail","/retail?section=food","/retail?section=drinks","/retail?section=coffee"]);
export function browseHref(href, pathname, search) {
  if (!browsePaths.has(pathname) || !browseTargets.has(href)) return href;
  if (!new URLSearchParams(search).getAll("method").includes("delivery")) return href;
  return href + (href.includes("?") ? "&" : "?") + "method=delivery";
}
