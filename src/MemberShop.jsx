'use client'
import {useEffect, useState} from 'react'
import {App} from './StoreApp'
import {member, memberProduct} from './member'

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

function AccountNotice({identity, cart}) {
  const sku = typeof window === 'undefined' ? '' : location.hash.match(/^#\/personal\/shop\/([^/]+)$/)?.[1]
  const destination = cart ? member.cart : memberProduct(sku || '') || member.shop
  return <section className="retail">
    <h1>{cart ? 'Your cart' : 'Retail'}</h1>
    {!identity ? <p role="status">Checking your account…</p> :
      identity.kind === 'signed_out' ? <a href={destination}>Sign in to Member</a> :
      <p role="alert">Your account could not be verified. <a href={member.support}>Contact support</a></p>}
  </section>
}

export function MemberShop({
  Retail, ports, route, readOriginalPlatformIdentity,
  MemberSharedCartEntry, MemberShopCartQuantity, cartTheme
}) {
  const [identity, invalidate] = useAccount(readOriginalPlatformIdentity)
  const account = identity?.kind === 'ready' ? identity.accountId : null
  const cart = route === '/cart'
  let content
  if (!account) {
    content = <AccountNotice identity={identity} cart={cart}/>
  } else if (cart) {
    content = <section className={['shop-order',cartTheme].join(' ')}>
      <h1>Your cart</h1>
      <MemberSharedCartEntry accountId={account} locale="en"
        fallback={<a href="/retail">Browse Retail</a>}
        onExperiences={() => location.assign('/retail')}/>
    </section>
  } else {
    content = <Retail retail ports={ports} accountId={account}
      onConcepts={() => location.assign('/stores')}
      onSessionInvalidated={invalidate} onCart={() => location.assign('/cart')}/>
  }
  return <App key={account || 'visitor'} signedIn={!!account}
    cartQuantity={account && !cart ? <MemberShopCartQuantity accountId={account}/> : null}
    pageContent={<main>{content}</main>}/>
}
