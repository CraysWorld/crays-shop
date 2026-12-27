"use client";
import {useEffect,useState} from "react";
import {ArrowRight,ArrowLeft,Search,MapPin,Truck} from "lucide-react";
import {retailView,inSection} from "./shop-return.mjs";
import {forest} from "./Locations";
import {initialShopBrowse,browseShopProducts,shopPageSize} from "./shop-browse";
import {memberProduct} from "./member";
import {readCommerce,readCart} from "./core-commerce";

const money=n=>"US$"+(n/100).toFixed(2);
const image=p=>"/retail/images/"+p.image;

const sorts={selection:"Featured","price-asc":"Lowest price","price-desc":"Highest price","name-asc":"Name A–Z","name-desc":"Name Z–A"};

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
      stock:verified?report.level:null,status:verified?stock[report.level]:"Availability not confirmed",image:p.image};
  });
}

export function Method({delivery,deliver}){
  return <div role="group" aria-label="Order method">
    <button aria-pressed={!delivery} onClick={()=>deliver(false)}><MapPin/>Pickup</button>
    <button aria-pressed={delivery} onClick={()=>deliver(true)}><Truck/>Crays delivery · {money(forest.deliveryMinor)}</button>
  </div>;
}

function Summary({item,delivery,deliver,section}){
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
        <p className="item-note">{item.status}</p>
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
      {checkout?<p>Payment is unavailable. No order has been placed.</p>:<a className="button button--dark" href="/checkout">Review order <ArrowRight/></a>}
    </>}
    <a className="back-products" href="/retail">Browse products <ArrowRight/></a>
  </section>;
}

function useStoreRead(cart){
  const [state,show]=useState(null);
  const [attempt,retry]=useState(0);
  useEffect(()=>{
    let controller;
    const reset=()=>{controller?.abort();show(null)};
    const load=async()=>{
      reset();
      if(document.hidden)return;
      const request=new AbortController();
      controller=request;
      const {signal}=request;
      const timer=setTimeout(()=>{if(!signal.aborted){request.abort();show({cart,error:"UNAVAILABLE"})}},12000);
      try{
        const data=await readCommerce(cart?null:forest.slug,signal);
        if(!signal.aborted)show({cart,value:cart?readCart(data):readMenu(data)});
      }catch(e){if(!signal.aborted)show({cart,error:e.message||"UNAVAILABLE"})}
      finally{clearTimeout(timer)}
    };
    const restore=e=>{if(e.persisted)load()};
    const events=[[window,"pagehide",reset],[window,"pageshow",restore],[document,"visibilitychange",load],[window,"storage",load],[window,"focus",load]];
    events.forEach(([target,event,fn])=>target.addEventListener(event,fn));
    load();
    return ()=>{controller?.abort();events.forEach(([target,event,fn])=>target.removeEventListener(event,fn))};
  },[cart,attempt]);
  return [state?.cart===cart?state:null,()=>retry(n=>n+1)];
}

function StoreStatus({path,error,retry,delivery,section}){
  const title=path==="/cart"?"My cart":path==="/checkout"?"Checkout":section==="food"?"Food":section==="drinks"?"Drinks":"Food & drinks";
  const signIn=error==="SIGN_IN";
  return <section className="guest-store retail"><div>
    <p className="store-label">Crays Retail · Forest City{delivery?" · Delivery":""}</p>
    <h1>{title}</h1>
    <p role="status">{!error?"Checking store availability…":signIn?"Sign in with your Crays account to continue.":error==="DENIED"?"This account does not have access.":path==="/cart"?"Your shared cart could not be loaded.":path==="/checkout"?"Checkout could not be loaded. No order has been placed.":"The store cannot confirm products and availability right now."}</p>
    {error&&<div className="item-actions">
      {signIn?<a className="button button--light" href="/account">Sign in or register</a>:<button onClick={retry}>Try again</button>}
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
  const [state,retry]=useStoreRead(cart);
  if(!params||!state||state.error)return <StoreStatus path={path} delivery={!cart&&delivery} section={cart?null:params?.get("section")} error={state?.error} retry={retry}/>;
  if(cart)return <Basket order={state.value} checkout={path==="/checkout"}/>;
  const prices=state.value;
  const code=params.get("product");
  const section=params?.get("section");
  const items=prices.filter(p=>inSection(p.category,section));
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
    return <section className="retail">{item?<Summary section={section} key={item.id} item={item} delivery={delivery} deliver={deliver}/>:
      <><h1>Product not found</h1><a href="/retail">Browse products</a></>}</section>;
  }
  return <section className="retail shop-list">
    <p className="store-label">Crays Retail · Forest City</p>
    <div className="list-heading"><h1>{section==="food"?"Food":section==="drinks"?"Drinks":"Food & drinks"}</h1>
      <Method delivery={delivery} deliver={deliver}/>
    </div>
    <div className="retail-fields">
      <label><Search/><input aria-label="Search products" type="search" placeholder="Search products" value={filter.query} onChange={e=>change({query:e.target.value})}/></label>
      <select aria-label="Category" value={filter.category} onChange={e=>change({category:e.target.value})}>
        {["All categories",...new Set(items.map(p=>p.category).sort())].map(c=><option key={c}>{c}</option>)}</select>
      <select aria-label="Sort products" value={filter.sort} onChange={e=>change({sort:e.target.value})}>
        {Object.entries(sorts).map(([v,n])=><option key={v} value={v}>{n}</option>)}</select>
    </div>
    <div className="list-heading"><h2 aria-live="polite" tabIndex={-1} id="result-count">{matches.length} {matches.length===1?"product":"products"}</h2>
      {(filter.query||filter.category!=="All categories"||section)&&<a href={retailView(null,null,delivery)}>Clear filters</a>}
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
