'use client'
import {usePathname} from 'next/navigation'
import {App} from './StoreApp'
import {AccountBoundary, useVerifiedAccount} from './AccountBoundary'
import {StoreReadRevision} from './useStoreRead'
import {isOriginalPlatformOrigin, readOriginalPlatformIdentity} from './original-platform-identity'
import {ShoppingAccess} from './ShoppingAccess'
import {member} from './member'

const titles = {
  '/orders':'My purchases', '/cart':'My cart', '/checkout':'Checkout',
  '/retail':'Food & drinks', '/shop':'Food & drinks', '/offers':'Food & drinks'
}

function VerifiedPage({route, directory}) {
  const [identity,,checking,revision] = useVerifiedAccount(readOriginalPlatformIdentity, isOriginalPlatformOrigin)
  const ready = identity?.kind === 'ready'
  const disconnected = identity?.reason === 'core'
  const signedIn = ready || disconnected || ['blocked','binding_required'].includes(identity?.kind)
  if (directory || ready) {
    const page = <StoreReadRevision.Provider value={ready && !checking ? revision : null}>
      <App signedIn={signedIn}/>
    </StoreReadRevision.Provider>
    return directory ? page : <AccountBoundary key={identity.accountId} checking={checking}>{page}</AccountBoundary>
  }
  const guest = identity?.kind === 'signed_out'
  return <App signedIn={signedIn} pageContent={<main className="retail guest-store"><div>
    <p className="store-label">Crays Retail · Forest City</p>
    <h1>{titles[route]}</h1>
    {checking ? <p role="status">Checking your account…</p> : guest ? <>
      <ShoppingAccess route={route}/>
      {route === '/checkout' ? <a href="/cart">View my cart</a> :
        <a className="button button--light" href="/account">Sign in or register</a>}
    </> : <>
      <p role="alert">{disconnected ? 'You’re signed in. Your Member account and shared cart are temporarily unavailable.' :
        identity?.kind === 'blocked' ? 'Your account is currently blocked.' :
        identity?.kind === 'binding_required' ? 'This login is not linked to a Crays account.' :
        'We could not verify your account.'}</p>
      <div className="item-actions">
        <button onClick={()=>location.reload()}>Try again</button>
        <a href={member.support}>Contact support</a>
      </div>
    </>}
    {route === '/orders' && <p><a href={member.receipts}>Invoices &amp; receipts in Member</a></p>}
  </div></main>}/>
}

export function StorePage() {
  const route = usePathname().replace(/\/+$/, '') || '/'
  const directory = route === '/stores' || route === '/find-a-store'
  return directory || Object.hasOwn(titles,route) ? <VerifiedPage route={route} directory={directory}/> : <App/>
}
