import {useState,useEffect,useRef} from 'react'
import {Search,MapPin,ArrowRight,ShoppingBag,Truck,Receipt,MessageCircle,ChevronRight} from 'lucide-react'
import locations from './locations.json'
import {readDirectory} from './core-commerce'
import {useStoreRead} from './useStoreRead'
import {projectRetailDirectory,searchStores} from './directory.mjs'

export const forest=locations.find(s=>s.slug==='crays-retail-forest-city')
function StoreTime({zone}){
 const [clock,show]=useState(null)
 useEffect(()=>{
   const formatter=new Intl.DateTimeFormat('en-GB',{timeZone:zone,hour:'2-digit',minute:'2-digit'})
   const tick=()=>show(formatter.format(new Date()))
   tick()
   const timer=setInterval(tick,15000)
   return ()=>clearInterval(timer)
 },[zone])
 return <span>{clock?clock+' local time':zone.replaceAll('_',' ')}</span>
}
async function loadStores(signal){
 const data=await readDirectory(signal)
 if(!Array.isArray(data?.stores))throw Error('UNAVAILABLE')
 return data.stores.length?projectRetailDirectory(data.stores):[]
}

function LocationStatus({state,retry}){
 const error=state?.error
 const login=error==='SIGN_IN'
 const message=!state?'Checking store availability…':login?'Sign in to check store availability.':
   error==='DENIED'?'This account cannot view store availability.':
   error?'We couldn’t verify store availability.':'No stores are currently listed for ordering.'
 return <div className="location-notice">
   <p role="status">{message}</p>
   {login?<a href="/account">Sign in</a>:
    state&&<button type="button" onClick={retry}>Try again</button>}
 </div>
}

export function Locations({onNavigate}){
 const [query,change]=useState('')
 const input=useRef(null)
 const [state,retry]=useStoreRead(loadStores)
 // Published contact information stays searchable during an outage.
 // Only the current Core result may expose an ordering route.
 const confirmed=state?.value
 const matches=searchStores(confirmed??locations,query)
 return <section className="place" aria-labelledby="finder-title">
   <p className="place-label">Crays Store</p>
   <h1 id="finder-title">Find a store</h1>
   {!confirmed?.length&&<LocationStatus state={state} retry={retry}/>}
   {confirmed?.length!==0&&<>
   <label className="place-query"><Search aria-hidden="true"/><input ref={input} type="search" aria-label="Search by city, store or country" placeholder="City, store or country" value={query} onChange={e=>change(e.target.value)}/></label>
   <p className="place-count" role="status">{matches.length===0?'No matching stores':!confirmed?'Store information':matches.length===1?'1 store':matches.length+' stores'}</p>
   {!matches.length&&<button type="button" className="reset-locations" onClick={()=>{change('');input.current.focus()}}>Show all stores</button>}
   {matches.map(s=><article key={s.slug} className="place-card">
    <h2>{s.name}</h2>
    <p>{[s.area,s.region].filter(Boolean).join(', ')} · <StoreTime zone={s.timezone}/></p>
    {confirmed&&<div className="place-services"><span><MapPin/> Pickup</span>
    {s.deliveryMinor!==null&&<span><Truck/> Delivery rate · {new Intl.NumberFormat('en-US',{style:'currency',currency:s.currency,currencyDisplay:'code'}).format(s.deliveryMinor/100)}</span>}</div>}
    {s.slug===forest.slug&&<div className="place-actions">{confirmed&&<a className="place-primary" href="/retail" onClick={onNavigate}>Browse this store <ArrowRight/></a>}<a href="/delivery" onClick={onNavigate}>Pickup &amp; delivery</a></div>}
    <small>{s.seller}</small>
   </article>)}
   </>}
 </section>
}

export function StorePhone({links,onNavigate,compact=false}){
 const options=compact?[[ShoppingBag,'My cart',links.cart],[Truck,'Pickup & delivery','/delivery']]:
   [[ShoppingBag,'My cart',links.cart],[Receipt,'My purchases',links.payments],[MessageCircle,'Member support',links.support]]
 return <div className={'pocket'+(compact?' pocket-small':'')}>
   <div className="pocket-top"><span>Crays Retail</span><strong>Forest City</strong>
    <span>{forest.region} · {forest.currency}</span></div>
   <div className="pocket-links">{options.map(([Icon,title,href])=><a key={title} href={href} onClick={onNavigate}><Icon aria-hidden="true"/><span>{title}</span><ChevronRight aria-hidden="true"/></a>)}</div>
   <a className="pocket-shop" href="/retail" onClick={onNavigate}>Browse Retail <ArrowRight aria-hidden="true"/></a>
 </div>
}
