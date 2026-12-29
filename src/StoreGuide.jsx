import {useState} from 'react'
import {MapPin,ArrowUpRight} from 'lucide-react'
import locations from './locations.json'

const mapped=locations.filter(s=>s.guide)
export function StoreGuide({store}){
  const [selected,select]=useState('')
  const entries=store?[store]:mapped
  const active=entries.find(s=>s.slug===selected)??entries[0]
  if(!active?.guide)return null
  const {guide}=active
  return <section className={'shop-guide'+(store?' compact-guide':'')} aria-label="Store map">
    <div className="guide-copy">
      {!store&&<><span>Locations</span><h2>{active.area.split(',')[0]}, {active.region}</h2></>}
      {entries.map(s=><div key={s.slug}>
        {entries.length>1?<button type="button" aria-pressed={s===active} onClick={()=>select(s.slug)}>{s.guide.name}</button>:
          <h3><MapPin size={22} aria-hidden="true"/>{s.guide.name}</h3>}
        {s===active&&<>
          <address>{guide.address}</address>
          <a target="_blank" rel="noreferrer" href={guide.url} aria-label={'View '+guide.name+' on Google Maps'}>View map <ArrowUpRight size={18} aria-hidden="true"/></a>
        </>}
      </div>)}
    </div>
    <div className="guide-map">
      <img src={guide.map} width="1200" height="750" loading="lazy" alt=""/>
      <a className="guide-marker" style={{left:guide.x+'%',top:guide.y+'%'}} href={guide.url} target="_blank" rel="noreferrer" aria-label={'Open directions to '+guide.name+' on Google Maps'}><MapPin size={42} aria-hidden="true"/></a>
      <a className="guide-credit" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap contributors</a>
    </div>
  </section>
}
