"use client";
import {Orders} from "./Orders";
import {browseHref} from "./shop-return.mjs";
import {usePathname,useSearchParams} from "next/navigation";
import { Suspense, useContext, useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Basket,
  CaretRight,
  Coffee,
  Drop,
  ForkKnife,
  Leaf,
  List,
  MagnifyingGlass,
  MapPin,
  Receipt,
  ShoppingBag,
  UserCircle,
  X,
} from "@phosphor-icons/react";

import {StoreReadRevision} from "./useStoreRead";
import {Locations} from "./Locations";
import {StoreGuide} from "./StoreGuide";
import Landing, {StoreBanner} from "./Landing";
import Retail from "./Retail";
import {Information,topics} from "./Information";
import {member} from "./member";

function MethodLink({href, ...props}) {
  const pathname = usePathname();
  const search = useSearchParams();
  return <a {...props} href={browseHref(href, pathname, search)}/>;
}

function BrowseLink(props) {
  return <Suspense fallback={<a {...props}/>}><MethodLink {...props}/></Suspense>;
}

const navItems = [
  { label: "Food", href: "/food" },
  { label: "Drinks", href: "/drinks" },
  { label: "Crays Coffee", href: "/retail?section=coffee" },
  { label: "Retail", href: "/retail" },
  { label: "My purchases", href: member.orders },
];

const foodCategories = [
  {
    eyebrow: "ALL DAY",
    title: "Freshly made",
    copy: "Croissants, sandwiches, salads and warm favourites prepared for fast-moving days.",
    icon: ForkKnife,
  },
  {
    eyebrow: "BETTER BREAKS",
    title: "Snacks that fit",
    copy: "Fruit, yogurt, bakery treats and small bites for every kind of stop.",
    icon: ShoppingBag,
  },
  {
    eyebrow: "CLEAR CHOICES",
    title: "Know what’s inside",
    copy: "Ingredients, allergens and nutrition will be visible before you buy.",
    icon: Leaf,
  },
];

const drinkCategories = [
  {
    eyebrow: "CRAYS COFFEE",
    title: "Coffee at the Store",
    href: "/retail?section=coffee",
    copy: "Explore the full Crays Coffee range at the same prices, from espresso to seasonal matcha.",
    icon: Coffee,
  },
  {
    eyebrow: "CHILLED",
    title: "Ready when you are",
    copy: "Water, juices, soft drinks and Crays originals kept perfectly cold.",
    icon: Drop,
  },
  {
    eyebrow: "SMARTER PICKS",
    title: "Easy to compare",
    copy: "Clear product information and simple filters make every choice faster.",
    icon: MagnifyingGlass,
  },
];

function Logo({ compact = false }) {
  return (
    <a className={`brand ${compact ? "brand--compact" : ""}`} href="/" aria-label="Crays Store home">
      <img src="/assets/crays-logo.svg" alt="" />
    </a>
  );
}

function revealMenuLink(event) {
  const menu = event.currentTarget;
  const link = event.target;
  if (link === menu || !link.matches("a:focus-visible")) return;
  const frame = menu.getBoundingClientRect();
  const item = link.getBoundingClientRect();
  const gap = 10;
  if (item.bottom > frame.bottom - gap) menu.scrollTop += item.bottom - frame.bottom + gap;
  else if (item.top < frame.top + gap) menu.scrollTop -= frame.top + gap - item.top;
}

function Header({signedIn,cartQuantity,accountHref="/account"}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef(null);
  const menuRef = useRef(null);
  const pathname = usePathname();

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const closeOnEscape = (event) => {
      if (event.key !== "Escape") return;
      setMenuOpen(false);
      menuButtonRef.current?.focus();
    };
    const closeOutside = ({target}) => {
      if (!menuRef.current?.contains(target) && !menuButtonRef.current?.contains(target)) setMenuOpen(false);
    };
    document.addEventListener("keydown", closeOnEscape);
    document.addEventListener("focusin", closeOutside);
    document.addEventListener("pointerdown", closeOutside);
    return () => {
      document.removeEventListener("keydown", closeOnEscape);
      document.removeEventListener("focusin", closeOutside);
      document.removeEventListener("pointerdown", closeOutside);
    };
  }, [menuOpen]);

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <header className="site-header">
        <Logo />
        {pathname === "/" && <nav className="store-nav" aria-label="Shop">
          <a href="/food">Food</a>
          <a href="/drinks">Drinks</a>
          <a href="/retail?section=coffee">Coffee</a>
          <a href="/stores">Locations</a>
        </nav>}
        <div className="header-actions">
          <a className="account-link" href={accountHref} aria-label={signedIn?"My account":"Log in to My account"}>
            {signedIn?"Account":"Log in"}
          </a>
          <a className="basket-link" href="/cart" aria-label={cartQuantity?undefined:"View shared cart"}>
            <Basket /><span aria-hidden="true">Cart</span>
            {cartQuantity&&<strong className="shared-quantity" aria-live="polite">
              <i>View shared cart</i>{cartQuantity}
            </strong>}
          </a>
          <button
            className="menu-button"
            ref={menuButtonRef}
            type="button"
            onClick={() => setMenuOpen((value) => !value)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
          >
            <span>Menu</span>{menuOpen ? <X /> : <List />}
          </button>
        </div>
      </header>
      <div ref={menuRef} onFocus={revealMenuLink} id="mobile-menu" className={`mobile-menu ${menuOpen ? "is-open" : ""}`} aria-hidden={!menuOpen} inert={!menuOpen}>
        <nav aria-label="Mobile navigation">
          {navItems.map((item) => (
            <BrowseLink key={item.href} href={item.href}>
              <span>{item.label}</span>
              <CaretRight />
            </BrowseLink>
          ))}
          <a href="/stores">
            <span>Find a store</span>
            <MapPin />
          </a>
          <a href={accountHref}>
            <span>My account</span>
            <UserCircle />
          </a>
        </nav>
      </div>
    </>
  );
}

function LocalShopping() {
  return <section className="store-address">
    <div><small>Crays Store</small><h2>Shop your way</h2></div>
    <div>
      <h3>Pick it up or have it delivered.</h3>
      <p>Collect your order on the way home, or check local delivery options and fees for your area.</p>
    </div>
    <a href="/stores">Find your pickup point <ArrowRight/></a>
    <a href="/delivery">How delivery works <ArrowRight/></a>
  </section>;
}

function MorningCampaign() {
  return (
    <section className="morning-campaign">
      <img
        src="/assets/morning-bundle.png"
        alt="Crays breakfast bundle with croissant sandwich, yogurt, espresso drink and fruit"
        loading="lazy"
      />
      <div className="morning-campaign__content">
        <p className="eyebrow">YOUR MORNING. YOUR STORE.</p>
        <h2><span>Mornings,</span> made better.</h2>
        <p>Start with breakfast. Explore the food and drinks menu.</p>
        <BrowseLink className="button button--light" href="/retail">
          Browse the menu
        </BrowseLink>
      </div>
    </section>
  );
}

function StoreBreakfast() {
  return <section className="store-breakfast">
    <StoreBanner>BREAKFAST / CRAYS STORE / FOOD &amp; DRINKS /</StoreBanner>
    <p className="eyebrow">YOUR MORNING. YOUR STORE.</p>
    <h2><span>Mornings,</span><br/>made better.</h2>
    <p>Start with breakfast. Explore the food and drinks menu.</p>
    <BrowseLink className="button button--light" href="/retail">
      Browse the menu <ArrowRight/>
    </BrowseLink>
    <div className="store-trio">
      {["coffee-croissant","sandwich-drink","donut-coffee"].map((item,i)=>
        <BrowseLink key={item} href={i===2?"/retail?section=coffee":"/food"}>
          <img src={"/assets/offer-"+item+".webp"} alt="" loading="lazy"/>
          <span>{["Croissants","Sandwiches","Coffee"][i]} <ArrowRight/></span>
        </BrowseLink>)}
    </div>
  </section>;
}

function MemberLinks() {
  const links = [
    ["My cart", "/cart", ShoppingBag],
    ["My purchases", member.orders, Receipt],
    ["Member support", member.support, UserCircle],
  ];
  return <section className="store-members">
    <div>
      <p className="eyebrow">Crays Member</p>
      <h2><span>My</span> shopping</h2>
      <a className="button button--dark" href="/account">My account <ArrowRight/></a>
    </div>
    <nav aria-label="My shopping">
      {links.map(([label,href,Icon]) => <a key={href} href={href}><Icon/>{label}<ArrowUpRight/></a>)}
    </nav>
    <div className="store-mosaic" aria-hidden="true">
      {["hero-storefront","auto-checkout-store","morning-bundle"].map(name=>
        <img key={name} src={"/assets/"+name+".webp"} alt="" loading="lazy"/>)}
    </div>
    <StoreBanner>My shopping / Crays Member / My shopping / Crays Member /</StoreBanner>
  </section>;
}

function StoreFinderBand() {
  return <section className="finder-band">
    <div><h2>Your local store</h2><p>Explore pickup and delivery options near you.</p></div>
    <a className="button button--light" href="/stores">Find a store <ArrowRight /></a>
  </section>;
}

const social = [
 ['GitHub','github.svg','https://github.com/CraysCircle'],
 ['X','x.svg','https://x.com/CraysCircle'],
 ['Open Collective','opencollective.svg','https://opencollective.com/crays'],
 ['Reddit','reddit.svg','https://www.reddit.com/r/Crays/'],
 ['Telegram','telegram.svg','https://t.me/craysclub'],
 ['TikTok','tiktok.svg','https://www.tiktok.com/@thorbenbiesenbac1'],
 ['YouTube','youtube.svg','https://www.youtube.com/@CraysCircle'],
 ['LinkedIn','linkedin.svg','https://www.linkedin.com/company/crays/'],
 ['Instagram','instagram.svg','https://www.instagram.com/crays_circle/'],
 ['Nostr','nostr.webp','https://www.crays.net'],
 ['Discord','discord.svg','https://discord.gg/dpYZk8xAvR'],
];

function StoreCulture(){
 return <section className="store-culture" aria-labelledby="culture-title">
   <StoreBanner>Local favourites / Crays Store / Life among people /</StoreBanner>
   <span className="culture-label">Store culture</span>
   <h2 id="culture-title"><span>Belong Here,</span><br/>Live<br/>The Culture</h2>
   <p>A coffee before work. Lunch with friends. A snack on the way home.<br/> Your local Crays Store brings people together every day.</p>
 </section>;
}

function Footer() {
  const home=usePathname()==="/";
  const dialog = useRef(null);
  const columns = [
    ["Explore", [["Food","/food"],["Drinks","/drinks"],["Crays Coffee","/retail?section=coffee"],["Find a store","/stores"]]],
    ["Member", [["Retail","/retail"],["Shared cart","/cart"],["My purchases",member.orders],["Invoices & receipts",member.receipts]]],
    ["Help", [["Pickup & delivery","/delivery"],["Returns & refunds","/returns"],["Contact","/contact"],["FAQ","/faq"],["Messages",member.support],["My account","/account"]]],
    ["About", [["About Crays","/about"],["Privacy","/privacy"],["Terms","/terms"]]],
  ];
  return <footer className="site-footer">
    {home?<div className="store-end">
      <div className="store-end-row">
        <nav aria-label="Legal and help">
          <a href="/imprint">Imprint</a><a href="/terms">Terms and Conditions</a>
          <a href="/privacy">Privacy Policy</a><a href="/accessibility">Accessibility</a>
          <button type="button" onClick={()=>dialog.current.showModal()}>Cookie settings</button>
        </nav>
        <nav aria-label="Crays social media">{social.map(([name,file,href])=>
          <a key={name} href={href} target="_blank" rel="noreferrer" aria-label={name}>
            <img src={'/assets/footer-icons/'+file} width="22" height="22" alt="" loading="lazy"/>
          </a>)}</nav>
      </div>
      <details><summary>More store links</summary><div className="store-directory">
        {columns.map(([title,links])=><div key={title} className="footer-column"><h2>{title}</h2>
          {links.map(([label,href])=><a key={href} href={href}>{label}</a>)}</div>)}
      </div></details>
      <small>© {new Date().getFullYear()} Crays. All rights reserved.</small>
    </div>:<>
    <div className="footer-main">
      <div className="footer-brand"><Logo compact /></div>
      {columns.map(([title,links]) => <div key={title} className="footer-column">
        <h2>{title}</h2>{links.map(([label,href]) => <BrowseLink key={href} href={href}>{label}</BrowseLink>)}
      </div>)}
    </div>
    <div className="footer-legal">
      <div><a href="/imprint">Imprint</a><a href="/accessibility">Accessibility</a>
        <button type="button" onClick={()=>dialog.current.showModal()}>Cookie settings</button></div>
      <span>© 2026 Crays. All rights reserved.</span>
    </div>
    </>}
    <dialog ref={dialog} aria-labelledby="cookie-title">
      <h2 id="cookie-title">Cookie settings</h2>
      <p>This storefront has no optional cookies to switch on. Your account and cart run on Member.</p>
      <form method="dialog"><button className="button button--dark">Close</button></form>
    </dialog>
  </footer>;
}

function HomePage() {
  return <>
    <Landing /><LocalShopping />
    <StoreBreakfast /><StoreGuide /><MemberLinks /><StoreCulture />
  </>;
}

function CategoryPage({ type }) {
  const isFood = type === "food";
  const categories = isFood ? foodCategories : drinkCategories;
  return (
    <>
      <section className={`page-hero page-hero--${type}`}>
        <div>
          <p className="eyebrow">{isFood ? "FRESH. FAST. FULL OF CHOICE." : "HOT. COLD. ALWAYS READY."}</p>
          <h1>{isFood ? "Food for every part of your day." : "Drinks that move with you."}</h1>
          <p>
            {isFood
              ? "Breakfast, lunch, late-night snacks and everything in between."
              : "From your first coffee to something ice-cold for the road."}
          </p>
          <BrowseLink className="button button--light" href={"/retail?section="+type}>
            {isFood ? "Shop food" : "Shop drinks"}
          </BrowseLink>
        </div>
        <img
          src={isFood ? "/assets/offer-sandwich-drink.png" : "/assets/offer-coffee-croissant.png"}
          alt=""
        />
      </section>
      <section className="category-grid-section">
        <div className="section-heading">
          <h2>{isFood ? "Made for real days" : "Your next drink, sorted"}</h2>
        </div>
        <div className="category-grid">
          {categories.map(({ eyebrow, title, copy, icon: Icon, href }) => (
            <article key={title}>
              <Icon />
              <p className="eyebrow">{eyebrow}</p>
              <h3>{title}</h3>
              <p>{copy}</p>
              <BrowseLink href={href || "/retail?section="+type}>
                {href?.endsWith("=coffee")?"Browse Crays Coffee":isFood ? "Shop food" : "Shop drinks"} <ArrowUpRight />
              </BrowseLink>
            </article>
          ))}
        </div>
      </section>
      <MorningCampaign />
      <StoreFinderBand />
    </>
  );
}

function StoresPage() {
  const revision = useContext(StoreReadRevision);
  return <section className="stores-hero">
    <StoreReadRevision.Provider value={revision ?? null}>
      <Locations/>
    </StoreReadRevision.Provider>
  </section>;
}

function HelpPage() {
  return <section className="text-page">
    <p className="eyebrow">CRAYS STORE</p><h1>Shopping with Crays</h1>
    <h2>Where can I see available products?</h2>
    <p>Browse <BrowseLink href="/retail">food and drinks</BrowseLink> for product details and availability.</p>
    <h2>Can I pick up a Crays Coffee drink at the Store?</h2>
    <p>Choose from the <BrowseLink href="/retail?section=coffee">Crays Coffee range</BrowseLink> in the Store.
      Prices are the same at both locations. Availability depends on where you collect your order.</p>
    <h2>Why is my item already in the cart?</h2>
    <p>Crays Coffee, the Store and Member share <a href="/cart">one cart</a>.
      Check the pickup location under each item. To change locations, check availability at the new location
      before removing the original item and adding it again.</p>
    <h2>Can I get a delivery in Forest City?</h2>
    <p>Crays delivery costs US$3.50 per order within Forest City.
      Delivery booking is unavailable in this preview. <a href="/delivery">Check pickup and delivery details</a>.</p>
    <h2>Where can I find my order and receipt?</h2>
    <p>Open <a href={member.orders}>My purchases</a> for your order status.
      Find <a href={member.receipts}>invoices and receipts in Member</a> or <a href={member.support}>contact support</a>.</p>
  </section>;
}

function TextPage({kind}) {
  return <Information topic={kind} link={(id,label)=><a key={id} href={'/'+id}>{label}</a>}/>;
}

function PageRouter() {
  const path = usePathname().replace(/\/+$/, "") || "/";
  if (path === "/orders") return <Orders/>;
  if (path === "/") return <HomePage />;
  if (["/retail","/cart","/checkout","/shop","/offers"].includes(path) || path.startsWith("/shop/")) return <Retail path={path}/>;
  if (path === "/food") return <CategoryPage type="food" />;
  if (path === "/drinks") return <CategoryPage type="drinks" />;
  if (path === "/faq" || path === "/app") return <HelpPage />;
  if (path === "/stores" || path === "/find-a-store") return <StoresPage />;
  if (path === "/about-crays") return <TextPage kind="about" />;
  if (Object.hasOwn(topics,path.slice(1))) {
    return <TextPage kind={path.slice(1)} />;
  }
  return null;
}

/** @param {{pageContent?: import('react').ReactNode, signedIn?:boolean, accountHref?:string, cartQuantity?:import('react').ReactNode}} props */
export function App({pageContent = null, signedIn=false, cartQuantity=null, accountHref} = {}) {
  return (
    <div className={usePathname() === "/" ? "site-shell store-home" : "site-shell"}>
      <Header accountHref={accountHref} signedIn={signedIn} cartQuantity={cartQuantity} />
      {pageContent !== null ? <div id="main" tabIndex={-1}>{pageContent}</div> : <main id="main" tabIndex={-1}>
        <PageRouter />
      </main>}
      <Footer />
    </div>
  );
}
