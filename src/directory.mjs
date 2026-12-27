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
      area:forest?'Forest City, Johor':'',deliveryMinor:forest?350:null}
  })
  if(!stores.length||new Set(stores.map(s=>s.slug)).size!==stores.length)throw Error('Retail directory missing or repeated')
  return stores
}
const normal=s=>s.normalize('NFKD').replace(/\p{M}/gu,'').toLocaleLowerCase('en').replace(/[^\p{L}\p{N}]+/gu,' ').trim()
export function searchStores(stores,text){
  const words=normal(text).split(' ')
  return stores.filter(s=>{
    const tokens=normal([s.name,s.region,s.area,s.country].join(' ')).split(' ')
    return words.every(w=>tokens.some(t=>t.startsWith(w)))
  })
}
