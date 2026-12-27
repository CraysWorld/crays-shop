import {ArrowRight,ForkKnife,CupSoda,MapPin,Truck} from 'lucide-react'
export default function Landing(){
 return <div className="store-welcome">
 <section className="store-intro">
 <div className="store-scene"><img src="/assets/hero-storefront.png" alt="Two shoppers outside Crays Store at dusk" fetchPriority="high"/></div>
 <div className="store-message">
 <p className="store-tag">Your store. Your moment.</p>
 <h1>Everything here.<br/><span>Right near.</span></h1>
 <p className="store-lead">From your first coffee to a late-night snack, pick up your favourites or have them delivered in Forest City.</p>
 <div className="store-actions"><a href="/retail">Shop food &amp; drinks <ArrowRight/></a><a href="/cart">View my cart</a></div>
 </div>
 </section>
 <nav className="store-ribbon" aria-label="Explore the store">
 <a href="/food"><ForkKnife/> Food</a><a href="/drinks"><CupSoda/> Drinks</a>
 <a href="/stores"><MapPin/> Forest City pickup</a>
 <a href="/delivery"><Truck/> <span>Delivery · US$3.50</span></a></nav>
 </div>
}
