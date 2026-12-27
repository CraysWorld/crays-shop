import {projectRetailDirectory} from "./directory.mjs";

// Fixed persisted operation registered by Core. Only the server selects the
// account, Vendure deployment, stock scope and ERP mapping for this store.
const operationName="ClubMemberOwnCommerce";
const sha256Hash="sha256:3f9ad60e770a6df2bd84c8027f480eac95ee640f5ccc6c2bc6268a339668348c";
export async function readCommerce(storeSlug,signal){
  const menu=storeSlug!==null;
  const input=menu?{contractVersion:"retail-menu.v1",sharedStoreSlug:storeSlug}:{contractVersion:"1.1.0"};
  return readOperation(input,menu?"crays.member.retail-menu.v1":"crays.clubs.shared-cart-discovery.v1",signal);
}

export function readDirectory(signal){
  return readOperation({contractVersion:"retail-directory.v1"},"crays.member.retail-directory.v1",signal);
}

async function readOperation(input,schema,signal){
  const res=await fetch(location.origin==="http://localhost:8990"?"/api/club-member/graphql":"/api/graphql",{
    method:"POST",credentials:"same-origin",cache:"no-store",redirect:"error",signal,
    headers:{"content-type":"application/json",accept:"application/graphql-response+json, application/json"},
    body:JSON.stringify({operationName,variables:{input},extensions:{persistedQuery:{version:1,sha256Hash}}})
  });
  const reply=await res.json().catch(()=>null);
  const code=reply?.errors?.[0]?.extensions?.code;
  if(res.status===401||code==="UNAUTHENTICATED"||code==="IDENTITY_BINDING_REQUIRED")throw Error("SIGN_IN");
  if(res.status===403||code==="FORBIDDEN")throw Error("DENIED");
  const payload=reply?.data?.clubMemberOwnCommerce;
  if(!res.ok||reply?.errors?.length||payload?.schema!==schema||
     typeof payload.payloadJson!=="string"||payload.payloadJson.length>1048576)throw Error("UNAVAILABLE");
  return JSON.parse(payload.payloadJson);
}

export function readCart(result){
  if(result?.state==="absent")return null;
  const cart=result?.cart,order=cart?.data?.nativeOrder;
  if(result?.state!=="ready"||cart?.state!=="ready"||!Number.isSafeInteger(cart.cartVersion)||cart.cartVersion<1||
    !order?.orderReference||order.currency!=="USD"||cart.data.currency!==order.currency||
    !Number.isSafeInteger(order.totalMinorWithTax)||order.totalMinorWithTax<0||
    !Array.isArray(order.lines)||!Array.isArray(cart.data.lines)||!order.lines.length||
    cart.data.lines.length!==order.lines.length||new Set(order.lines.map(l=>l.variantReference)).size!==order.lines.length)
    throw Error("UNAVAILABLE");
  const lines=order.lines.map(line=>{
    if(!line.variantReference||typeof line.name!=="string"||!line.name.trim()||
       !Number.isSafeInteger(line.quantity)||line.quantity<1||!Number.isSafeInteger(line.totalMinorWithTax)||line.totalMinorWithTax<0||
       !cart.data.lines.some(l=>l.orderLineReference===line.variantReference&&l.quantity===line.quantity))
      throw Error("UNAVAILABLE");
    return {name:line.name,quantity:line.quantity,total:line.totalMinorWithTax};
  });
  return {lines,total:order.totalMinorWithTax};
}
export function readHistory(signal){
  return readOperation({contractVersion:"retail-history.v1"},"crays.member.retail-history.v1",signal);
}

// All sections use the same channel-scoped Member response. A menu from
// the former file-backed provider cannot establish a Vendure assignment.
export function currentPickupOffer(product,slug,now=Date.now()){
  const offer=product?.offer;
  if(!offer)return null;
  if(!product.sku.startsWith("CRAYS-COFFEE-")){
    if(offer.pickupStore!==undefined)return null;
    if(offer.validUntil===undefined)return offer;
    return typeof offer.validUntil==="string"&&Date.parse(offer.validUntil)>now?offer:null;
  }
  return slug==="crays-retail-forest-city"&&offer.pickupStore===slug&&
    typeof offer.validUntil==="string"&&Date.parse(offer.validUntil)>now?offer:null;
}

export async function readStoreMenu(slug,section,signal) {
  const menu=await readCommerce(slug,signal);
  if(menu?.source!=="vendure"||menu.store?.slug!==slug||menu.currency!=="USD"||
    menu.pricesApproved!==true||!Array.isArray(menu.products))throw Error("UNAVAILABLE");
  // Verify the same operator and store as the location picker before any
  // section filter, including Coffee products fulfilled by Retail.
  projectRetailDirectory([menu]);
  const variants=new Set(),skus=new Set();
  for(const p of menu.products){
    if(!p||typeof p.sku!=="string"||!/^CRAYS-(RETAIL|COFFEE)-[A-Z0-9-]{1,100}$/.test(p.sku)||
      skus.has(p.sku)||typeof p.variantId!=="string"||!/^[1-9][0-9]{0,199}$/.test(p.variantId)||
      variants.has(p.variantId)||p.bindingState!=="matched"||
      !Number.isSafeInteger(p.priceMinor)||p.priceMinor<1||
      !["IN_STOCK","LOW_STOCK","OUT_OF_STOCK"].includes(p.reportedStock?.level)||
      !Number.isFinite(Date.parse(p.reportedStock.observedAt))||
      (p.offer!==null&&(p.offer?.variantId!==p.variantId||p.offer.stock!==p.reportedStock.level||
        p.reportedStock.level==="OUT_OF_STOCK")))throw Error("UNAVAILABLE");
    p.offer=currentPickupOffer(p,slug);
    skus.add(p.sku);
    variants.add(p.variantId);
  }
  if(section==="coffee")return {...menu,products:menu.products.filter(p=>p.sku.startsWith("CRAYS-COFFEE-"))};
  return menu;
}
