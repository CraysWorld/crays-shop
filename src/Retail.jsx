"use client";
import {useEffect,useState} from "react";
import {forest} from "./Locations";
import {member,memberProduct} from "./member";
import {initialShopBrowse,browseShopProducts,shopPageSize} from "./shop-browse";
import {Search,ArrowRight} from "lucide-react";

const money=n=>"US$"+(n/100).toFixed(2);
const stock={IN_STOCK:"In stock",LOW_STOCK:"Low stock",OUT_OF_STOCK:"Out of stock"};
// Match the existing Member retail read contract. A catalogue does not authorise a sale.
export function readMenu(data){
  const store=data?.store;
  if(store?.slug!==forest.slug||store.seller!==forest.seller||store.country!==forest.country||
     store.name!==forest.name||store.timezone!==forest.timezone||store.sellerId!=="3"||store.fulfillment!=="pickup"||
     data.currency!==forest.currency||data.pricesApproved!==true||!Array.isArray(data.products)||
     new Set(data.products.map(p=>p.sku)).size!==data.products.length)throw Error("Invalid menu");
  return data.products.map(p=>{
    if(typeof p.sku!=="string"||!memberProduct(p.sku)||typeof p.name!=="string"||!p.name.trim()||
       typeof p.category!=="string"||!p.category.trim()||typeof p.image!=="string"||
       !/^[a-z0-9_-]+\.webp$/i.test(p.image)||!Number.isSafeInteger(p.priceMinor)||
       p.priceMinor<=0||p.priceMinor%25!==0)throw Error("Invalid listing");
    const report=p.reportedStock;
    const verified=p.bindingState==="matched"&&Object.hasOwn(stock,report?.level)&&Number.isFinite(Date.parse(report.observedAt));
    if(p.offer!==null&&(!verified||!p.offer||p.offer.stock!==report.level||report.level==="OUT_OF_STOCK"||
       !/^[1-9][0-9]{0,199}$/.test(p.offer.variantId)))throw Error("Invalid offer");
    return {id:p.sku,name:p.name,category:p.category,priceMinor:p.priceMinor,currency:data.currency,
      status:verified?stock[report.level]:"Availability not confirmed",image:p.image};
  });
}
function Method({delivery,deliver}){
  return <div role="group" aria-label="Order method">
      <button aria-pressed={!delivery} onClick={()=>deliver(false)}>Pickup</button>
      <button aria-pressed={delivery} onClick={()=>deliver(true)}>Crays delivery · {money(forest.deliveryMinor)}</button>
    </div>;
}

function GuestStore(){
  const [delivery,deliver]=useState(false);
  return <section className="retail guest-store">
    <p className="store-label">CRAYS RETAIL · FOREST CITY</p>
    <h1>Food & drinks</h1>
    <p>Choose how to get your order.</p>
    <Method delivery={delivery} deliver={deliver}/>
    <div aria-live="polite">
      {delivery ? <>
        <p>Crays delivery within Forest City costs {money(forest.deliveryMinor)} per order. Delivery booking is not available yet.</p>
        <a className="retail-link" href="/delivery">Delivery details <ArrowRight aria-hidden="true"/></a>
      </> : <>
        <p>Sign in to see products and pickup availability at Crays Retail Forest City.</p>
        <a className="retail-link" href={member.shop}>Open Retail in Member <ArrowRight aria-hidden="true"/></a>
        <a href="/account">Sign in or register</a>
      </>}
    </div>
  </section>;
}

export default function Retail(){
  return process.env.NEXT_PUBLIC_MEMBER_RETAIL==="same-origin" ? <ConnectedRetail/> : <GuestStore/>;
}

function ConnectedRetail(){
  const [result,show]=useState(null),[attempt,retry]=useState(0),[filter,set]=useState(initialShopBrowse);
  const [delivery,deliver]=useState(false),[selected,select]=useState(null);
  const change=part=>set({...filter,page:1,...part});
  useEffect(()=>{
    const controller=new AbortController();
    const clear=()=>{controller.abort();show(null);select(null);set(initialShopBrowse)};
    const resume=event=>{if(event.persisted)retry(n=>n+1)};
    window.addEventListener("pagehide",clear);
    window.addEventListener("pageshow",resume);
    fetch("/api/crays/member/retail",{cache:"no-store",credentials:"same-origin",redirect:"error",signal:controller.signal})
        .then(async r=>r.ok?{items:readMenu(await r.json())}:{error:r.status})
        .catch(()=>({error:503})).then(value=>{if(!controller.signal.aborted)show(value)});
    return ()=>{controller.abort();window.removeEventListener("pagehide",clear);window.removeEventListener("pageshow",resume)};
  },[attempt]);
  const items=result?.items||[],matches=browseShopProducts(items,filter);
  const first=(filter.page-1)*shopPageSize;
  const heading=selected?selected.name:"Food & drinks";
  const account=result?.error===401;
  function detail(item){select(item);document.getElementById("retail-title")?.focus()}
  return <section className="retail">
    <p className="store-label">Crays Retail · Forest City</p>
    <h1 id="retail-title" tabIndex={-1}>{heading}</h1>
    {!selected&&<p className="method-intro">Choose pickup or local delivery.</p>}
    <Method delivery={delivery} deliver={deliver}/>
    {delivery&&<p role="status">Within Forest City only. Delivery booking is not available in this preview. <a href="/delivery">Delivery details</a></p>}
    {!result?<p role="status">Loading products…</p>:result.error?<section>
      <h2>{account?"Browse with your Crays account":result.error===403?"Retail access is unavailable for this account":"Products could not be loaded"}</h2>
      <p>{account?"Sign in through Member to see the current selection.":"Check the connection or contact Member support. No order has been placed."}</p>
      {account?<><a className="retail-link" href={member.shop}>Open Retail in Member <ArrowRight/></a> <a href="/account">Sign in or register</a></>:<><button onClick={()=>{show(null);retry(n=>n+1)}}>Try again</button> <a href={member.support}>Contact support</a></>}
    </section>:selected?<section>
      <button onClick={()=>detail(null)}>Back to products</button>
      <div className="retail-detail"><img alt="" src={'/retail/images/'+selected.image}/><div>
        <p>{selected.category}</p><h2>{money(selected.priceMinor)}</h2><p>{selected.status}</p>
        <p>{forest.seller}</p>
        {!delivery&&<a className="retail-link" href={memberProduct(selected.id)}>Check pickup in Member <ArrowRight/></a>}
      </div></div></section>:<>
      <div className="retail-fields">
        <label><Search/><input aria-label="Search products" type="search" placeholder="Search products" value={filter.query} onChange={e=>change({query:e.target.value})}/></label>
        <select aria-label="Category" value={filter.category} onChange={e=>change({category:e.target.value})}>
        {["All categories",...new Set(items.map(p=>p.category))].map(c=><option key={c}>{c}</option>)}</select>
        <select aria-label="Sort products" value={filter.sort} onChange={e=>change({sort:e.target.value})}>
        {Object.entries({selection:"Featured","price-asc":"Lowest price","price-desc":"Highest price","name-asc":"Name A–Z","name-desc":"Name Z–A"}).map(([v,n])=><option key={v} value={v}>{n}</option>)}</select>
      </div>
      <h2 aria-live="polite">{matches.length} {matches.length===1?"product":"products"}</h2>
      {!matches.length&&<button onClick={()=>set(initialShopBrowse)}>Clear filters</button>}
      <div className="retail-grid">{matches.slice(first,first+shopPageSize).map(p=><button key={p.id} onClick={()=>detail(p)}>
        <img loading="lazy" src={'/retail/images/'+p.image} alt=""/><span>{p.category}</span><b>{p.name}</b>
        <strong>{money(p.priceMinor)}</strong><span>{p.status}</span></button>)}</div>
      {matches.length>shopPageSize&&<div className="retail-pages">
        <button disabled={!first} onClick={()=>{change({page:filter.page-1});detail(null)}}>Previous</button>
        {filter.page} / {Math.ceil(matches.length/shopPageSize)}
        <button disabled={first+shopPageSize>=matches.length} onClick={()=>{change({page:filter.page+1});detail(null)}}>Next</button></div>}
    </>}
  </section>;
}
