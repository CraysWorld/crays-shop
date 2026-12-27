import {readHistory} from "./core-commerce";
import {useStoreRead} from "./useStoreRead";
import {member} from "./member";

const states = {
  submitting:"Checkout started", open:"Checkout open", pending:"Payment pending",
  paid:"Test payment confirmed", expired:"Checkout expired",
  not_started:"Checkout stopped before payment"
};
const date = new Intl.DateTimeFormat("en-GB",{
  dateStyle:"medium",timeStyle:"short",timeZone:"Asia/Kuala_Lumpur"
});
const amount = new Intl.NumberFormat("en-MY",{style:"currency",currency:"USD",currencyDisplay:"code"});

async function loadOrders(signal){
  const result=await readHistory(signal);
  if(result?.sandbox!==true||result.currency!=="USD"||typeof result.more!=="boolean"||
    !Array.isArray(result.entries)||result.entries.length>50||(result.more&&result.entries.length!==50)||
    result.entries.some(row=>typeof row?.orderReference!=="string"||!/^[a-zA-Z0-9_-]{1,180}$/.test(row.orderReference)||
      typeof row.state!=="string"||!Object.hasOwn(states,row.state)||!Number.isSafeInteger(row.totalMinor)||
      row.totalMinor<1||typeof row.createdAt!=="string"||new Date(row.createdAt).toISOString()!==row.createdAt))
    throw Error("UNAVAILABLE");
  return result;
}

export function Orders(){
  const [state,reload]=useStoreRead(loadOrders);
  const login=state?.error==="SIGN_IN";
  const history=state?.value;
  return <section className={'retail '+(history?'order-list':'guest-store')}>
    <div>
      <p className="store-label">Forest City · Sandbox</p>
      <h1>My purchases</h1>
      {!history?<div>
        <p role="status">{!state?"Checking your purchases…":login?"Sign in to see your checkouts.":
          state.error==="DENIED"?"This account cannot view these purchases.":
          "We couldn’t check your purchases. If you just checked out, check again before placing another order."}</p>
        {state&&<div className="item-actions">
          {login?<a className="button button--light" href="/account">Sign in</a>:<button onClick={reload}>Try again</button>}
          <a href={member.support}>Contact support</a>
        </div>}
      </div>:<>
        <p>Checkouts that include Forest City Retail. Each total covers the entire shared cart. Times are local to Malaysia.</p>
        <p>Test payments do not trigger pickup or delivery.</p>
        <p role="status">{history.more?"Showing the latest 50 checkouts.":!history.entries.length?"No matching checkouts found.":""}</p>
        <ol>{history.entries.map((entry,i)=><li key={i}>
          <div><strong>{entry.orderReference}</strong><time dateTime={entry.createdAt}>{date.format(new Date(entry.createdAt))}</time></div>
          <span>{states[entry.state]}</span>
          <strong>{amount.format(entry.totalMinor/100)}</strong>
        </li>)}</ol>
        <div className="item-actions"><button onClick={reload}>Refresh</button>
          <a href="/retail">Shop food &amp; drinks</a><a href={member.support}>Contact support</a></div>
      </>}
      <p className="member-documents"><a href={member.receipts}>Invoices &amp; receipts in Member</a></p>
    </div>
  </section>;
}
