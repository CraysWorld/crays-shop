// Display data only. Location, seller, service and price still need approval per order.
export function projectRetailDirectory(menus) {
  const regions = new Intl.DisplayNames(['en'],{type:'region',fallback:'none'})
  const stores = menus.map(({store,currency})=>{
    if(!store||!/^crays-retail-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(store.slug)||
       !/^[A-Z]{2}$/.test(store.country)||!regions.of(store.country)||
       !/^[A-Z]{3}$/.test(currency)||typeof store.name!=='string'||!store.name.trim()||
       typeof store.timezone!=='string'||!store.timezone.includes('/')||
       typeof store.seller!=='string'||!store.seller.trim()||store.fulfillment!=='pickup')
      throw Error('Invalid retail directory entry')
    new Intl.DateTimeFormat('en',{timeZone:store.timezone})
    const {name,country,slug,timezone,seller}=store
    const forest=slug==='crays-retail-forest-city'
    if(forest&&(name!=='Crays Retail Forest City'||store.sellerId!=='3'||seller!=='Crays Club Malaysia Sdn. Bhd.'||
        country!=='MY'||currency!=='USD'||timezone!=='Asia/Kuala_Lumpur'))throw Error('Forest City context mismatch')
    return {slug,name,country,region:regions.of(country),timezone,seller,currency,
      ...(forest&&store.point!==undefined?{point:directoryPoint(store.point)}:{}),area:forest?'Forest City, Johor':'',deliveryMinor:forest?350:null}
  })
  if(!stores.length||new Set(stores.map(s=>s.slug)).size!==stores.length)throw Error('Retail directory missing or repeated')
  return stores
}
const normal=s=>s.normalize('NFKD').replace(/\p{M}/gu,'').toLocaleLowerCase('en').replace(/[^\p{L}\p{N}]+/gu,' ').trim()
export function searchStores(stores,text){
  const words=normal(text).split(' ')
  return stores.filter(s=>{
    const tokens=normal([s.name,s.region,s.area,s.country,s.guide?.name,s.guide?.address,s.point?.address,s.point?.postal,s.point?.city,s.point?.counter].join(' ')).split(' ')
    return words.every(w=>tokens.some(t=>t.startsWith(w)))
  })
}
function directoryPoint(p){
 if(p===undefined)return
 const valid=text=>typeof text==='string'&&text.trim()===text&&text.length>0&&text.length<=200&&!/[\x00-\x1f\x7f]/.test(text)
 if(!p||![p.address,p.city,p.counter].every(valid)||typeof p.postal!=='string'||!/^\d{5}$/.test(p.postal)||
    !Array.isArray(p.hours)||!p.hours.length||p.hours.length>28)throw Error('Invalid pickup location')
 const hours=[]
 for(const {weekday,opensAt,closesAt} of p.hours){
   const prev=hours.at(-1)
   if(!Number.isInteger(weekday)||weekday<0||weekday>6||
      typeof opensAt!=='string'||typeof closesAt!=='string'||!/^([01]\d|2[0-3]):[0-5]\d$/.test(opensAt)||
      !/^(([01]\d|2[0-3]):[0-5]\d|24:00)$/.test(closesAt)||opensAt>=closesAt||
      (prev&&(prev.weekday>weekday||(prev.weekday===weekday&&prev.closesAt>opensAt))))throw Error('Invalid pickup hours')
   hours.push({weekday,opensAt,closesAt})
 }
 return {counter:p.counter,address:p.address,city:p.city,postal:p.postal,hours}
}
