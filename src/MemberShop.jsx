'use client'
import {useEffect, useState} from 'react'
import {App} from './StoreApp'
import {member} from './member'
import {shopReturnView} from './shop-return.mjs'

// Only the private Member host supplies the original reader and UI modules.
// Keep this route local while the Shop preview has no qualified Member BFF.
function useAccount(readIdentity) {
  const [identity, setIdentity] = useState(null)
  useEffect(() => {
    let request
    function reset() {
      request?.abort()
      setIdentity(null)
    }
    async function check() {
      reset()
      if (document.hidden) return
      if (location.origin !== 'http://localhost:8990') {
        setIdentity({kind:'unavailable'})
        return
      }
      const controller = new AbortController()
      request = controller
      const {signal} = controller
      const timer = setTimeout(() => {
        if (signal.aborted) return
        controller.abort()
        setIdentity({kind:'unavailable'})
      }, 8000)
      try {
        const next = await readIdentity(signal)
        if (!signal.aborted) setIdentity(next)
      } catch {
        if (!signal.aborted) setIdentity({kind:'unavailable'})
      } finally {
        clearTimeout(timer)
      }
    }
    const restore = event => { if (event.persisted) check() }
    const events = [
      [window, 'pagehide', reset], [window, 'pageshow', restore],
      [document, 'visibilitychange', check], [window, 'focus', check],
      [window, 'storage', check]
    ]
    events.forEach(([target, event, fn]) => target.addEventListener(event, fn))
    check()
    return () => {
      request?.abort()
      events.forEach(([target, event, fn]) => target.removeEventListener(event, fn))
    }
  }, [readIdentity])
  return [identity, () => setIdentity({kind:'signed_out'})]
}

function AccountNotice({identity, title, links, checkout}) {
  return <section className="retail guest-store"><div>
    <p className="store-label">Crays Retail · Forest City</p>
    <h1>{title}</h1>
    {!identity ? <p role="status">Checking your account…</p> :
      identity.kind === 'signed_out' ? <>
        <p>Sign in with your Crays account to continue shopping.
          {checkout && ' You can review your order before you pay.'}</p>
        <div className="item-actions">
          <a className="button button--light" href={links.login}>Log in</a>
          <a href={links.signup}>Create account</a>
        </div>
      </> :
      <p role="alert">Your account could not be verified. <a href={member.support}>Contact support</a></p>}
  </div></section>
}

export function MemberShop({
  Retail, ports, route, readOriginalPlatformIdentity, authLinks,
  MemberSharedCartEntry, MemberShopCartQuantity, cartTheme
}) {
  const [identity, invalidate] = useAccount(readOriginalPlatformIdentity)
  const account = identity?.kind === 'ready' ? identity.accountId : null
  const cart = route === '/cart' || route === '/checkout'
  const title = route === '/checkout' ? 'Checkout' : cart ? 'Your cart' : 'Food & drinks'
  const links = identity?.kind === 'signed_out' ? (authLinks?.(shopReturnView(window.location)) ?? member) : null
  let content
  if (!account) {
    content = <AccountNotice checkout={route === '/checkout'} identity={identity} title={title} links={links}/>
  } else if (cart) {
    content = <section className={['shop-order',cartTheme].join(' ')}>
      <h1>{title}</h1>
      <MemberSharedCartEntry accountId={account} locale="en"
        fallback={<a href="/retail">Browse Retail</a>}
        onExperiences={() => location.assign('/retail')}/>
    </section>
  } else {
    content = <Retail retail ports={ports} accountId={account}
      onConcepts={() => location.assign('/stores')}
      onSessionInvalidated={invalidate} onCart={() => location.assign('/cart')}/>
  }
  return <App key={account || 'visitor'} signedIn={!!account} accountHref={links?.login}
    cartQuantity={account && !cart ? <MemberShopCartQuantity accountId={account}/> : null}
    pageContent={<main>{content}</main>}/>
}
