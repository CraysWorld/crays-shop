"use client";
import {usePathname} from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Basket,
  CaretRight,
  Coffee,
  DeviceMobile,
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

import {member} from "./member";

const navItems = [
  { label: "Food", href: "/food" },
  { label: "Drinks", href: "/drinks" },
  { label: "Retail", href: member.shop },
  { label: "My purchases", href: member.payments },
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
    eyebrow: "BARISTA QUALITY",
    title: "Coffee, your way",
    href: member.coffee,
    copy: "Espresso, cappuccino, iced coffee and fast favourites from morning to late.",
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
      <img src="/assets/crays-mark.svg" alt="" />
      <strong>crays</strong>{" "}
      <span>store</span>
    </a>
  );
}

function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef(null);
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
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [menuOpen]);

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <div className="utility-bar">In fast. Out easy.</div>
      <header className="site-header">
        <Logo />
        <nav className="desktop-nav" aria-label="Primary navigation">
          {navItems.map((item) => (
            <a key={item.href} href={item.href}>
              {item.label}
            </a>
          ))}
        </nav>
        <div className="header-actions">
          <a className="store-link" aria-label="Find a store" href="/stores">
            <MapPin weight="bold" />
            <span>Find a store</span>
          </a>
          <a className="account-link" href="/account" aria-label="My account">
            <UserCircle weight="regular" />
            <span>My account</span>
          </a>
          <a className="basket-link" href={member.cart} aria-label="View shared cart">
            <Basket />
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
            {menuOpen ? <X /> : <List />}
          </button>
        </div>
      </header>
      <div id="mobile-menu" className={`mobile-menu ${menuOpen ? "is-open" : ""}`} aria-hidden={!menuOpen} inert={!menuOpen}>
        <nav aria-label="Mobile navigation">
          {navItems.map((item) => (
            <a key={item.href} href={item.href}>
              <span>{item.label}</span>
              <CaretRight />
            </a>
          ))}
          <a href="/stores">
            <span>Find a store</span>
            <MapPin />
          </a>
          <a href="/account">
            <span>My account</span>
            <UserCircle />
          </a>
        </nav>
      </div>
    </>
  );
}

function ServiceRibbon() {
  const services = [
    [ForkKnife, "Food"],
    [Drop, "Drinks"],
    [MapPin, "Forest City"],
    [Basket, "Member cart"],
  ];
  return (
    <div className="service-ribbon" aria-label="Crays Store services">
      {services.map(([Icon, label]) => (
        <div className="service-item" key={label}>
          <Icon />
          <span>{label}</span>
        </div>
      ))}
    </div>
  );
}

function HomeHero() {
  return (
    <section className="home-hero">
      <div className="home-hero__image">
        <img
          src="/assets/hero-storefront.png"
          alt="Two customers walking past a Crays Store at dusk"
          fetchPriority="high"
        />
      </div>
      <div className="home-hero__content">
        <p className="eyebrow">FOREST CITY · MALAYSIA</p>
        <h1>EVERYTHING HERE. RIGHT NEAR.</h1>
        <p className="hero-copy">
          Explore food and drinks in Retail. Check availability and pick up in Forest City.
        </p>
        <div className="button-row">
          <a className="button button--dark" href={member.shop}>
            Open Retail
          </a>
          <a className="text-link text-link--dark" href={member.cart}>
            View my cart
          </a>
        </div>
      </div>
    </section>
  );
}

function PickupSteps() {
  const steps = [
    {
      number: "01",
      title: "CHOOSE",
      copy: "Open Retail in Member to see the current selection.",
      icon: DeviceMobile,
    },
    {
      number: "02",
      title: "REVIEW",
      copy: "Check your items and pickup details in your shared cart.",
      icon: Basket,
    },
    {
      number: "03",
      title: "PICK UP",
      copy: "Wait for confirmation before collecting your order.",
      icon: Receipt,
    },
  ];

  return (
    <>
      <section className="auto-section">
        <img
          className="auto-section__background"
          src="/assets/auto-checkout-store.png"
          alt="Crays Store automatic-checkout entrance at night"
        />
        <div className="auto-section__content">
          <p className="eyebrow">CRAYS RETAIL</p>
          <h2>
            SIGN IN.
            <br />
            PICK UP.
            <br />
            MOVE ON.
          </h2>
          <p>
            Use your Crays account to browse Retail and check your shared cart.
          </p>
          <div className="button-row">
            <a className="button button--light" href={member.cart}>
              View my cart
            </a>
            <a className="text-link text-link--light" href="/stores">
              Find a store <ArrowRight />
            </a>
          </div>
        </div>
        <img
          className="auto-section__phone"
          src="/assets/crays-phone.png"
          alt="Crays App showing a checked-in visit, detected items and a ready receipt"
        />
      </section>
      <section className="steps-section" aria-labelledby="steps-heading">
        <p className="eyebrow" id="steps-heading">
          AS EASY AS THAT
        </p>
        <div className="steps-grid">
          {steps.map(({ number, title, copy, icon: Icon }) => (
            <article className="step-card" key={number}>
              <div>
                <span className="step-number">{number}</span>
                <h3>{title}</h3>
                <p>{copy}</p>
              </div>
              <Icon />
            </article>
          ))}
        </div>
      </section>
    </>
  );
}

function AppBand() {
  return (
    <section className="app-band">
      <div className="app-band__content">
        <h2>YOUR STORE IN YOUR POCKET.</h2>
        <p>Find your purchases and contact support in Member.</p>
        <a className="button button--dark" href={member.payments}>
          My purchases
        </a>
      </div>
      <img
        src="/assets/crays-phone.png"
        alt="Crays App automatic-checkout visit"
        loading="lazy"
      />
    </section>
  );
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
        <h2>MORNINGS, MADE BETTER.</h2>
        <p>Start with breakfast. Check today’s selection in Retail.</p>
        <a className="button button--light" href="/stores">
          Find a store
        </a>
      </div>
    </section>
  );
}

function MemberLinks() {
  const links = [
    ["Retail", member.shop, "offer-sandwich-drink"],
    ["My cart", member.cart, "offer-coffee-croissant"],
    ["My purchases", member.payments, "offer-donut-coffee"],
  ];
  return <section className="offers-section">
    <div className="section-heading"><h2>YOUR STORE IN MEMBER</h2></div>
    <div className="offer-grid">
      {links.map(([label,href,image]) => <a key={href} href={href} className="offer-card">
        <div className="offer-card__image"><img loading="lazy" src={"/assets/"+image+".png"} alt="" /></div>
        <div className="offer-card__body"><h3>{label}</h3><ArrowUpRight /></div>
      </a>)}
    </div>
  </section>;
}

function StoreFinderBand() {
  return <section className="finder-band">
    <div><h2>FOREST CITY</h2><p>Malaysia · Check pickup availability in Member.</p></div>
    <a className="button button--light" href={member.shop}>Open Retail <ArrowRight /></a>
  </section>;
}

function Footer() {
  const dialog = useRef(null);
  const columns = [
    ["Explore", [["Food","/food"],["Drinks","/drinks"],["Find a store","/stores"]]],
    ["Member", [["Retail",member.shop],["Shared cart",member.cart],["My purchases",member.payments]]],
    ["Help", [["FAQ","/faq"],["Messages",member.support],["My account","/account"]]],
    ["About", [["About Crays","/about"],["Privacy","/privacy"],["Terms","/terms"]]],
  ];
  return <footer className="site-footer">
    <div className="footer-main">
      <div className="footer-brand"><Logo compact /></div>
      {columns.map(([title,links]) => <div key={title} className="footer-column">
        <h3>{title}</h3>{links.map(([label,href]) => <a key={href} href={href}>{label}</a>)}
      </div>)}
    </div>
    <div className="footer-legal">
      <div><a href="/accessibility">Accessibility</a>
        <button type="button" onClick={()=>dialog.current.showModal()}>Cookie settings</button></div>
      <span>© 2026 Crays. All rights reserved.</span>
    </div>
    <dialog ref={dialog} aria-labelledby="cookie-title">
      <h2 id="cookie-title">Cookie settings</h2>
      <p>This storefront has no optional cookies to switch on. Your account and cart run on Member.</p>
      <form method="dialog"><button className="button button--dark">Close</button></form>
    </dialog>
  </footer>;
}

function HomePage() {
  return <>
    <HomeHero /><ServiceRibbon /><PickupSteps /><AppBand />
    <MorningCampaign /><MemberLinks /><StoreFinderBand />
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
          <h1>{isFood ? "FOOD FOR EVERY PART OF YOUR DAY." : "DRINKS THAT MOVE WITH YOU."}</h1>
          <p>
            {isFood
              ? "Breakfast, lunch, late-night snacks and everything in between."
              : "From your first coffee to something ice-cold for the road."}
          </p>
          <a className="button button--light" href="/stores">
            Find a store
          </a>
        </div>
        <img
          src={isFood ? "/assets/offer-sandwich-drink.png" : "/assets/offer-coffee-croissant.png"}
          alt=""
        />
      </section>
      <section className="category-grid-section">
        <div className="section-heading">
          <h2>{isFood ? "MADE FOR REAL DAYS" : "YOUR NEXT DRINK, SORTED"}</h2>
        </div>
        <div className="category-grid">
          {categories.map(({ eyebrow, title, copy, icon: Icon, href }) => (
            <article key={title}>
              <Icon />
              <p className="eyebrow">{eyebrow}</p>
              <h3>{title}</h3>
              <p>{copy}</p>
              <a href={href || member.shop}>
                {href ? "Coffee in Member" : "Retail in Member"} <ArrowUpRight />
              </a>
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
  return <>
    <section className="stores-hero"><div>
      <p className="eyebrow">CRAYS STORE · MALAYSIA</p>
      <h1>FIND A STORE</h1>
      <p>Choose your location to see the selection in your account.</p>
    </div></section>
    <StoreFinderBand />
  </>;
}

function HelpPage() {
  return <section className="text-page">
    <p className="eyebrow">FOREST CITY</p><h1>Shopping with Crays</h1>
    <h2>Where can I see available products?</h2>
    <p>Sign in to <a href={member.shop}>Retail in Member</a> for product details and availability.</p>
    <h2>Where is my cart?</h2>
    <p>Open your <a href={member.cart}>shared Member cart</a> to review items before paying.</p>
    <h2>How do I check an order?</h2>
    <p>Check <a href={member.payments}>your purchases</a> or <a href={member.support}>contact support</a>.</p>
  </section>;
}

function TextPage({ kind }) {
  const content = {
    privacy: ["PRIVACY", "Privacy comes before convenience.", "The production privacy notice will describe every purpose, legal basis, recipient, retention period and customer right before customer data is collected."],
    terms: ["TERMS", "Clear rules, written for real people.", "Customer terms, purchase terms and Store-specific seller information will be published before transactions are enabled."],
    accessibility: ["ACCESSIBILITY", "Crays Store should work for everyone.", "We are building keyboard, screen-reader, contrast, motion and responsive support into the frontend from its first release."],
    about: ["ABOUT CRAYS STORE", "Your Crays Store in Forest City.", "Crays Store combines fresh everyday retail, a premium customer experience and technology that removes friction without removing control."],
  };
  const [eyebrow, title, copy] = content[kind] || content.about;
  return (
    <section className="text-page">
      <p className="eyebrow">{eyebrow}</p>
      <h1>{title}</h1>
      <p>{copy}</p>
      <section aria-label="Operating Entity"><p className="eyebrow">Operating Entity</p><h2>Crays AG</h2><address>Schindellegistrasse 73<br />CH-8808 Pfäffikon<br />Switzerland</address><p>CEO: Kai Thorben Biesenbach</p></section>
      <a className="text-link text-link--dark" href="/">
        Back to home <ArrowRight />
      </a>
    </section>
  );
}

function PageRouter() {
  const path = usePathname().replace(/\/+$/, "") || "/";
  if (path === "/") return <HomePage />;
  if (path === "/food") return <CategoryPage type="food" />;
  if (path === "/drinks") return <CategoryPage type="drinks" />;
  if (path === "/faq" || path === "/app") return <HelpPage />;
  if (path === "/stores" || path === "/find-a-store") return <StoresPage />;
  if (path === "/about-crays") return <TextPage kind="about" />;
  if (["/privacy", "/terms", "/accessibility", "/about"].includes(path)) {
    return <TextPage kind={path.slice(1)} />;
  }
  return null;
}

/** @param {{pageContent?: import('react').ReactNode}} props */
export function App({pageContent = null} = {}) {
  return (
    <div className="site-shell">
      <Header />
      {pageContent !== null ? <div id="main" tabIndex={-1}>{pageContent}</div> : <main id="main">
        <PageRouter />
      </main>}
      <Footer />
    </div>
  );
}
