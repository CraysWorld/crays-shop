import {ArrowRight,ForkKnife,CupSoda,MapPin,Truck} from 'lucide-react'

const aisles = [
  ['/food','Food',ForkKnife,'offer-sandwich-drink'],
  ['/drinks','Drinks',CupSoda,'morning-bundle'],
  ['/stores','Forest City pickup',MapPin,'auto-checkout-store'],
  ['/delivery','Delivery · US$3.50',Truck,'offer-donut-coffee'],
]

function StoreTape(){
  return <div className="store-tape" aria-hidden="true">
    {[0,1,2,3].map(n=><div key={n}>
      <span>Forest City</span><span>Malaysia</span>
      <span><img src="/assets/crays-mark.svg" alt=""/>Crays Store</span>
      <span>In fast. Out easy.</span><span>Pickup</span><span>Delivery · US$3.50</span>
    </div>)}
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
      <span className="store-stamp">Forest City / Malaysia / Store</span>
    </section>
    <div className="store-choice">
      <p className="store-tag">Your store. Your moment.</p>
      <p className="store-lead">From your first coffee to a late-night snack, pick up your favourites or have them delivered in Forest City.</p>
    </div>
    <nav className="store-ribbon" aria-label="Explore the store">
      {aisles.map(([href,label,Icon,photo])=><a href={href} key={href}>
        <img src={'/assets/'+photo+'.webp'} alt=""/>
        <span><Icon/>{label}</span>
      </a>)}
    </nav>
  </div>
}
