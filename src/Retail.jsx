"use client";
import {useEffect,useState} from "react";
import {ArrowRight,ArrowLeft,Search,MapPin,Truck} from "lucide-react";
import {retailView,inSection} from "./shop-return.mjs";
import {projectRetailDirectory} from "./directory.mjs";
import {forest} from "./Locations";
import {initialShopBrowse,browseShopProducts,shopPageSize} from "./shop-browse";
import {memberProduct} from "./member";
import {useStoreRead} from "./useStoreRead";
import {readCommerce,readCart,readStoreMenu} from "./core-commerce";

const money=n=>"US$"+(n/100).toFixed(2);
const image=p=>(p.id.startsWith("CRAYS-COFFEE-")?"/retail/coffee/":"/retail/images/")+p.image;

const sorts={selection:"Featured","price-asc":"Lowest price","price-desc":"Highest price","name-asc":"Name A–Z","name-desc":"Name Z–A"};

const stock={IN_STOCK:"In stock",LOW_STOCK:"Low stock",OUT_OF_STOCK:"Out of stock"};
// Match the existing Member retail read contract. A catalogue does not authorise a sale.
export function readMenu(data){
  const store=data?.store;
  if(store?.slug!==forest.slug||data.pricesApproved!==true||!Array.isArray(data.products)||
     new Set(data.products.map(p=>p.sku)).size!==data.products.length)throw Error("Invalid menu");
  projectRetailDirectory([data]);
  return data.products.map(p=>{
    const coffee=p.sku?.startsWith("CRAYS-COFFEE-");
    const extension=coffee?/^[a-z0-9_-]+[.](png|avif|jpeg)$/i:/^[a-z0-9_-]+[.]webp$/i;
    if(typeof p.sku!=="string"||!memberProduct(p.sku)||typeof p.name!=="string"||!p.name.trim()||
       typeof p.category!=="string"||!p.category.trim()||typeof p.image!=="string"||
       !extension.test(p.image)||!Number.isSafeInteger(p.priceMinor)||
       p.priceMinor<=0)throw Error("Invalid listing");
    const report=p.reportedStock;
    const verified=p.bindingState==="matched"&&Object.hasOwn(stock,report?.level)&&Number.isFinite(Date.parse(report.observedAt));
    if(p.offer!==null&&(!verified||!p.offer||p.offer.stock!==report.level||report.level==="OUT_OF_STOCK"||
       !/^[1-9][0-9]{0,199}$/.test(p.offer.variantId)))throw Error("Invalid offer");
    const showStock=verified&&(p.offer!==null||report.level==="OUT_OF_STOCK");
    return {id:p.sku,name:p.name,category:p.category,priceMinor:p.priceMinor,currency:data.currency,
      expiresAt:p.offer?.validUntil?Date.parse(p.offer.validUntil):null,
      stock:showStock?report.level:null,status:showStock?stock[report.level]:verified?"Ordering unavailable":"Availability not confirmed",image:p.image};
  });
}

export function Method({delivery,deliver}){
  return <div role="group" aria-label="Order method">
    <button aria-pressed={!delivery} onClick={()=>deliver(false)}><MapPin/>Pickup</button>
    <button aria-pressed={delivery} onClick={()=>deliver(true)}><Truck/>Crays delivery · {money(forest.deliveryMinor)}</button>
  </div>;
}

function Summary({item,delivery,deliver,section,retry}){
  return <div className="store-summary">
    <a className="back-products" href={retailView(null,section,delivery)}><ArrowLeft/> Back to products</a>
    <div className="summary-body">
      <img src={image(item)} alt={item.name}/>
      <div>
        <p className="store-label">{item.category}</p>
        <h1>{item.name}</h1>
        <strong className="item-price">{money(item.priceMinor)}</strong>
        <p>{forest.name}</p>
        <Method delivery={delivery} deliver={deliver}/>
        <p className="item-note" role="status">{item.status}</p>
        {item.expired&&<button className="button button--dark" onClick={retry}>Check availability again</button>}
        <p className="item-note">Prices include applicable taxes. {delivery?"Delivery requires a confirmed Forest City address and time.":"Pickup at Crays Retail Forest City."}</p>
        <p role="status">Ordering is unavailable until the store can confirm your order.</p>
        <a className="back-products" href="/cart">View my cart <ArrowRight/></a>
      </div>
    </div>
  </div>;
}

function Basket({order,checkout}){
  return <section className="retail shop-basket">
    <h1>{checkout?"Checkout":"My cart"}</h1>
    {!order?<p>Your cart is empty.</p>:<>
      {order.lines.map((l,i)=><div className="summary-row" key={i}><span>{l.quantity} × {l.name}</span><strong>{money(l.total)}</strong></div>)}
      <div className="summary-row estimated">Order total <strong>{money(order.total)}</strong></div>
      {checkout?<p>Payment is unavailable. Check <a href="/orders">My purchases</a> for any earlier attempt.</p>:<a className="button button--dark" href="/checkout">Review order <ArrowRight/></a>}
    </>}
    <a className="back-products" href="/retail">Browse products <ArrowRight/></a>
  </section>;
}

const loadCart=async signal=>readCart(await readCommerce(null,signal));
async function loadMenu(signal){
  const start=performance.now(), wall=Date.now(), budget=2050;
  const controller=new AbortController();
  const cancel=()=>controller.abort();
  signal.throwIfAborted();
  signal.addEventListener("abort",cancel,{once:true});
  const timer=setTimeout(cancel,budget);
  try{
    const items=readMenu(await readStoreMenu(forest.slug,null,controller.signal));
    if(controller.signal.aborted||Math.max(Date.now()-wall,performance.now()-start)>=budget)throw Error("UNAVAILABLE");
    return items;
  }finally{
    clearTimeout(timer);
    signal.removeEventListener("abort",cancel);
  }
}

// Only Core can renew availability. Keep the current filters while an offer expires.
function useCurrentProducts(items){
  const [,refresh]=useState(0);
  const now=Date.now();
  const products=items?.map(item=>item.expiresAt!==null&&item.expiresAt<=now
    ? {...item,expired:true,stock:null,status:"Availability needs checking"}
    : item);
  const next=products?.reduce((deadline,item)=>item.expiresAt>now?Math.min(deadline,item.expiresAt):deadline,Infinity);
  useEffect(()=>{
    if(!Number.isFinite(next))return;
    let timer;
    function tick(){
      const remaining=next-Date.now();
      if(remaining>0)timer=setTimeout(tick,Math.min(remaining,2147483647));
      else refresh(n=>n+1);
    }
    tick();
    return ()=>clearTimeout(timer);
  },[next]);
  return products;
}

function StoreStatus({path,error,retry,delivery,section}){
  const title=path==="/cart"?"My cart":path==="/checkout"?"Checkout":section==="coffee"?"Crays Coffee":section==="food"?"Food":section==="drinks"?"Drinks":"Food & drinks";
  const signIn=error==="SIGN_IN";
  return <section className="guest-store retail"><div>
    <p className="store-label">Crays Retail · Forest City{delivery?" · Delivery":""}</p>
    <h1>{title}</h1>
    <p role="status">{!error?"Checking store availability…":signIn?"Sign in with your Crays account to continue.":error==="DENIED"?"This account does not have access.":path==="/cart"?"Your shared cart could not be loaded.":path==="/checkout"?"We couldn’t verify your checkout. Check My purchases before trying to order again.":"The store cannot confirm products and availability right now."}</p>
    {error&&<div className="item-actions">
      {signIn?<a className="button button--light" href="/account">Sign in or register</a>:<button onClick={retry}>Try again</button>}
      {path==="/checkout"&&!signIn&&<a href="/orders">My purchases</a>}
      {path==="/retail"&&section!=="coffee"&&<a href={retailView(null,"coffee",delivery)}>Browse Crays Coffee</a>}
      <a href={path==="/retail"?"/stores":"/retail"}>{path==="/retail"?"Store details":"Browse products"}</a>
    </div>}
  </div></section>;
}

export default function Retail({path="/retail"}){
  const [params,update]=useState(null);
  const [filter,set]=useState(initialShopBrowse);
  const delivery=params?.getAll("method").includes("delivery");
  function deliver(selected){
    const href=retailView(params.get("product"),params.get("section"),selected);
    window.history.replaceState(window.history.state,"",href);
    update(new URLSearchParams(location.search));
  }
  useEffect(()=>{
    const sync=()=>{
      const next=new URLSearchParams(location.search);
      update(next);
      set({...initialShopBrowse,category:"All categories"});
    };
    sync();
    window.addEventListener("popstate",sync);
    return ()=>window.removeEventListener("popstate",sync);
  },[path]);
  const cart=path==="/cart"||path==="/checkout";
  const coffee=!cart&&params?.get("section")==="coffee";
  const [state,retry]=useStoreRead(cart?loadCart:loadMenu);
  const prices=useCurrentProducts(cart?null:state?.value);
  if(!params||!state||state.error)return <StoreStatus path={path} delivery={!cart&&delivery} section={cart?null:params?.get("section")} error={state?.error} retry={retry}/>;
  if(cart)return <Basket order={state.value} checkout={path==="/checkout"}/>;
  const code=params.get("product");
  const section=coffee?"coffee":params?.get("section");
  const items=prices.filter(p=>coffee?p.id.startsWith("CRAYS-COFFEE-"):inSection(p.category,section));
  const matches=browseShopProducts(items,filter);
  const change=part=>set({...filter,page:1,...part});
  const first=(filter.page-1)*shopPageSize;
  const pages=Math.ceil(matches.length/shopPageSize);
  function go(page){
    set({...filter,page});
    document.getElementById("result-count")?.focus();
  }
  if(code){
    const item=prices.find(p=>p.id===code);
    return <section className="retail">{item?<Summary section={section} key={item.id} item={item} delivery={delivery} deliver={deliver} retry={retry}/>:
      <><h1>Product not found</h1><a href="/retail">Browse products</a></>}</section>;
  }
  return <section className="retail shop-list">
    <p className="store-label">Crays Retail · Forest City</p>
    <div className="list-heading"><h1>{section==="coffee"?"Crays Coffee":section==="food"?"Food":section==="drinks"?"Drinks":"Food & drinks"}</h1>
      <Method delivery={delivery} deliver={deliver}/>
    </div>
    {!items.length&&<p role="status">No products in this section at Forest City right now.</p>}
    {items.some(item=>item.expired)&&<button className="button button--dark" onClick={retry}>Check availability again</button>}
    <div className="retail-fields">
      <label><Search/><input aria-label="Search products" type="search" placeholder="Search products" value={filter.query} onChange={e=>change({query:e.target.value})}/></label>
      <select aria-label="Category" value={filter.category} onChange={e=>change({category:e.target.value})}>
        {["All categories",...new Set(items.map(p=>p.category).sort())].map(c=><option key={c}>{c}</option>)}</select>
      <select aria-label="Sort products" value={filter.sort} onChange={e=>change({sort:e.target.value})}>
        {Object.entries(sorts).map(([v,n])=><option key={v} value={v}>{n}</option>)}</select>
    </div>
    <div className="list-heading"><h2 aria-live="polite" tabIndex={-1} id="result-count">{matches.length} {matches.length===1?"product":"products"}</h2>
      {(filter.query||filter.category!=="All categories"||(!coffee&&section))&&<a href={retailView(null,coffee?"coffee":null,delivery)}>Clear filters</a>}
    </div>
    <p className="item-note">Prices include applicable taxes. {delivery?"Local delivery costs US$3.50 per order within Forest City.":"Pickup at Crays Retail Forest City."}</p>
    <div className="shop-cards">{matches.slice(first,first+shopPageSize).map(p=>
      <a key={p.id} href={retailView(p.id,section,delivery)}>
        <img loading="lazy" src={image(p)} alt=""/>
        <small>{p.category}</small><b>{p.name}</b>
        <small>{p.status}</small><strong>{money(p.priceMinor)}</strong><span>View details <ArrowRight/></span>
      </a>)}</div>
    {pages>1&&<div className="retail-pages">
      <button disabled={!first} onClick={()=>go(filter.page-1)}>Previous</button>
      {filter.page} / {pages}
      <button disabled={filter.page>=pages} onClick={()=>go(filter.page+1)}>Next</button></div>}
    <p className="item-note">{forest.seller} · Forest City, Malaysia</p>
  </section>;
}
