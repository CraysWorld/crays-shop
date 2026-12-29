export const topics={
 imprint:['Imprint',['Website operator','Crays AG','Schindellegistrasse 73, CH-8808 Pfäffikon, Switzerland','CEO · Kai Thorben Biesenbach'],['Retail seller in Forest City',
   'Crays Club Malaysia Sdn. Bhd.',
   'Registered office',
   '17th Floor, Carnelian Tower 1',
   'Jalan Forest City 1, Pulau Satu, Forest City',
   '81550 Gelang Patah, Johor, Malaysia'
 ],['Contact','General legal enquiries through Crays Club','info@craysclub.com']],
 delivery:['Pickup & delivery',['Pickup in Forest City','Choose Crays Retail Forest City to collect an order. Wait for the ready-to-collect status before going to the store.'],['Local Crays delivery','The local Crays delivery area covers Forest City only. The fee is US$3.50 per delivery, regardless of item count. A saved address by itself does not confirm coverage.'],['Before you buy','Check the address, time and total including delivery. If a location or time cannot be confirmed, choose another available option. Delivery is not yet available for booking in this preview.']],
 returns:['Changes, cancellations & refunds',['An order needs attention','Open My purchases to check the latest order status. If the result is unclear, check the existing order before trying again.'],['Missing or damaged items','Contact Member support with the order reference and affected items. Never include a password, card number or security code.'],['Cancellations and refunds','Ask support to review your order. A support request does not confirm cancellation or a refund. Check the original payment record for the outcome.']],
 privacy:['Privacy',['Using this preview','The server receives the requested page, IP address and browser information to deliver the site. Product links can contain a product identifier. Keep personal details out of links.'],['Your Member account','Sign-in, registration, the shared cart, payment records and support run through Member. The store does not ask for your Member password or card number.'],['Cookies','This storefront uses no optional tracking cookies. Member sign-in has its own session on the Member site.'],['Questions about your data','Use the contact in the imprint for privacy enquiries. This preview notice covers browsing only.']],
 terms:['Shopping terms',['Scope of this preview','You can browse this site and access Member. No binding retail order, dispatch or payment can be made from this preview.'],['Retail in Malaysia','The seller for Forest City is Crays Club Malaysia Sdn. Bhd. Prices are in US dollars. Product availability depends on the selected store.'],['Fulfilment','Pickup and local delivery are separate choices. The delivery fee for Forest City is US$3.50 per delivery. A displayed item does not reserve stock.']],
 accessibility:['Accessibility',['Navigation','Use Tab and Shift + Tab to move between controls, Enter to follow a link and Escape to close an open menu or dialog. Use the skip link to go directly to the page content.'],['Report a barrier','Tell Member support which page and action were affected, and which browser or assistive technology you used.']],
 contact:['Contact',['Shopping help','Use Member support for questions about items, order status, pickup, delivery and receipts. Include your order reference when available.'],['General legal enquiries','info@craysclub.com']],
 about:['About Crays Store',['Forest City, Malaysia','Browse food and drinks from Crays Retail. Choose pickup or local delivery within Forest City.'],['One Crays account','Use your existing Member sign-in to access your shared cart, purchases and support.']]
}
export function Information({topic,link}){
 const [title,...sections]=topics[topic]
 return <section className="reader"><p className="kicker">Crays Store · Preview</p><h1>{title}</h1>
 {sections.map(([h,...lines])=><section key={h}><h2>{h}</h2>{lines.map(l=><p key={l}>{l==='info@craysclub.com'?<a href={'mailto:'+l}>{l}</a>:l}</p>)}</section>)}
 {['returns','contact','terms'].includes(topic)&&<nav aria-label="Order help">
   <a href="/orders">My purchases</a>
   <a href="/receipts">Invoices &amp; receipts in Member</a>
   <a href="/support">Member support</a>
 </nav>}
 {topic==='delivery'&&<nav aria-label="Browse by order method">
   <a href="/retail">Browse for pickup</a>
   <a href="/retail?method=delivery">Browse for Crays delivery · US$3.50</a>
 </nav>}
 <nav aria-label="Related pages">{Object.entries(topics).filter(([id])=>id!==topic).map(([id,[label]])=>link(id,label))}</nav></section>
}
