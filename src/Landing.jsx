import {useState} from 'react'
import {Pause, Play, ArrowRight,ForkKnife,CupSoda,MapPin,Truck} from 'lucide-react'

const aisles = [
  ['/food','Food',ForkKnife,'offer-sandwich-drink'],
  ['/drinks','Drinks',CupSoda,'morning-bundle'],
  ['/stores','Store pickup',MapPin,'auto-checkout-store'],
  ['/delivery','Local delivery',Truck,'offer-donut-coffee'],
]

function StoreTape(){
  const [paused,setPaused] = useState(false)
  const label = paused ? 'Resume moving banners' : 'Pause moving banners'
  return <div className="store-tape">
    <button type="button" className="tape-control" aria-label={label} title={label}
      aria-pressed={paused} onClick={()=>setPaused(value=>!value)}>
      {paused ? <Play/> : <Pause/>}
    </button>
    {[0,1,2,3].map(n=><div key={n} aria-hidden="true">
      <span>Food &amp; drinks</span><span>Crays Coffee</span>
      <span><img src="/assets/crays-mark.svg" alt=""/>Crays Store</span>
      <span>In fast. Out easy.</span><span>Pickup</span><span>Local delivery</span>
    </div>)}
  </div>
}

export function StoreBanner({children}){
  return <div aria-hidden="true" className="store-banner">
    <span>{children}</span><span>{children}</span>
  </div>
}

export default function Landing(){
  return <div className="store-welcome">
    <StoreTape/>
    <section className="store-intro">
      <div className="store-scene">
        <img src="/assets/hero-storefront.webp" alt="Two shoppers outside Crays Store at dusk" fetchPriority="high"/>
        <div className="store-echo" aria-hidden="true"/>
      </div>
      <div className="store-message">
        <h1>Everything here.<br/><span>Right near.</span></h1>
        <div className="store-actions">
          <a href="/retail">Shop food &amp; drinks <ArrowRight/></a>
          <a href="/cart">View my cart</a>
        </div>
      </div>
      <a className="store-stamp" href="/stores"><MapPin size={17}/> Find a store</a>
    </section>
    <div className="store-choice">
      <p className="store-tag">Your store. Your moment.</p>
      <p className="store-lead">From your first coffee to a late-night snack, find your favourites at your local Crays Store.</p>
    </div>
    <nav className="store-ribbon" aria-label="Explore the store">
      {aisles.map(([href,label,Icon,photo])=><a href={href} key={href}>
        <img src={'/assets/'+photo+'.webp'} alt=""/>
        <span><Icon/>{label}</span>
      </a>)}
    </nav>
  </div>
}
