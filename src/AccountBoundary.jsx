'use client'
import {useCallback, useEffect, useRef, useState} from 'react'

const offline = {kind:'unavailable'}

// The server reader is the only source of account identity. Never persist it.
export function useVerifiedAccount(readIdentity, allowedOrigin) {
  const [state, set] = useState({identity:null, checking:true, revision:0})
  const active = useRef(null)
  const invalidate = useCallback(() => active.current?.invalidate(state.identity), [state.identity])

  useEffect(() => {
    let current = null
    let request
    let timeout
    let away = false
    function cancel() {
      clearTimeout(timeout)
      request?.abort()
      request = undefined
    }
    function finish(identity) {
      cancel()
      current = identity
      set(previous => ({identity, checking:false, revision:previous.revision+1}))
    }
    function suspend(discard) {
      cancel()
      if (discard || current?.kind !== 'ready') current = null
      const identity = current
      set(previous => ({...previous, identity, checking:true}))
    }
    async function check() {
      suspend(false)
      if (document.hidden || away) return
      if (!allowedOrigin(location.origin)) return finish(offline)
      const controller = new AbortController()
      request = controller
      timeout = setTimeout(() => {
        if (request === controller) finish(offline)
      }, 8000)
      try {
        const identity = await readIdentity(controller.signal)
        if (request === controller) finish(identity)
      } catch {
        if (request === controller) finish(offline)
      }
    }
    active.current = {
      invalidate(identity) {
        if (identity?.kind === 'ready' && identity.accountId === current?.accountId)
          finish({kind:'signed_out'})
      }
    }
    function hide() { away = true; suspend(true) }
    function restore(event) {
      if (event.persisted) { away = false; check() }
    }
    function storage() { suspend(true); check() }
    const events = [
      [window,'pagehide',hide], [window,'pageshow',restore],
      [document,'visibilitychange',check], [window,'focus',check],
      [window,'storage',storage]
    ]
    events.forEach(([target,name,fn]) => target.addEventListener(name,fn))
    check()
    return () => {
      active.current = null
      cancel()
      events.forEach(([target,name,fn]) => target.removeEventListener(name,fn))
    }
  }, [readIdentity, allowedOrigin])
  return [state.identity, invalidate, state.checking, state.revision]
}

// Preserve the mounted Member command and its pending-write guards during
// revalidation. Both rendering and interaction wait for the account check.
export function AccountBoundary({checking, children}) {
  return <>
    <div hidden={checking} inert={checking} aria-busy={checking}>{children}</div>
    {checking && <p role="status">Checking your account…</p>}
  </>
}
