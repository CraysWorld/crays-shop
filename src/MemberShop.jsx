'use client'
import {AccountBoundary, useVerifiedAccount} from './AccountBoundary'
import {StoreReadRevision} from './useStoreRead'
import {ShoppingAccess} from './ShoppingAccess'
import {App} from './StoreApp'
import {member} from './member'
import {shopReturnView} from './shop-return.mjs'

const localOnly = origin => origin === 'http://localhost:8990'

function AccountNotice({identity, title, links, route}) {
  return <section className="retail guest-store"><div>
    <p className="store-label">Crays Retail · Forest City</p>
    <h1>{title}</h1>
    {!identity ? <p role="status">Checking your account…</p> :
      identity.kind === 'signed_out' ? <>
        <ShoppingAccess route={route}/>
        {route === '/checkout' ? <a className="button button--light" href="/cart">View my cart</a> :
        <div className="item-actions">
          <a className="button button--light" href={links.login}>Log in</a>
          <a href={links.signup}>Create account</a>
        </div>}
      </> :
      <p role="alert">Your account could not be verified. <a href={member.support}>Contact support</a></p>}
  </div></section>
}

export function MemberShop({
  Retail, ports, route, readOriginalPlatformIdentity, authLinks,
  MemberSharedCartEntry, MemberShopCartQuantity, cartTheme
}) {
  const [identity, invalidate, checking, revision] = useVerifiedAccount(readOriginalPlatformIdentity, localOnly)
  const account = identity?.kind === 'ready' ? identity.accountId : null
  const directory = route === '/stores' || route === '/find-a-store'
  const cart = route === '/cart' || route === '/checkout'
  const title = route === '/orders' ? 'My purchases' : route === '/checkout' ? 'Checkout' : cart ? 'Your cart' : 'Food & drinks'
  const links = identity?.kind === 'signed_out' ? (authLinks?.(shopReturnView(window.location)) ?? member) : null
  let content
  if (directory || (route === '/orders' && account)) {
    const page = <StoreReadRevision.Provider value={account && !checking ? revision : null}>
      <App signedIn={!!account} accountHref={links?.login}/>
    </StoreReadRevision.Provider>
    return directory ? page : <AccountBoundary key={account} checking={checking}>{page}</AccountBoundary>
  }
  if (!account) {
    content = <AccountNotice route={route} identity={identity} title={title} links={links}/>
  } else if (cart) {
    content = <section className={['shop-order',cartTheme].join(' ')}>
      <h1>{title}</h1>
      <MemberSharedCartEntry accountId={account} locale="en"
        fallback={<a href="/retail">Browse Retail</a>}
        onExperiences={() => location.assign('/retail')}/>
    </section>
  } else {
    content = <Retail retail accountRevision={revision} ports={ports} accountId={account}
      onConcepts={() => location.assign('/stores')}
      onSessionInvalidated={invalidate} onCart={() => location.assign('/cart')}/>
  }
  return <AccountBoundary checking={checking && !!account} key={account || 'visitor'}>
    <App signedIn={!!account} accountHref={links?.login}
    cartQuantity={account && !cart ? <MemberShopCartQuantity accountId={account}/> : null}
    pageContent={<main>{content}</main>}/>
  </AccountBoundary>
}
