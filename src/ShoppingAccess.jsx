export function ShoppingAccess({route, product}) {
  if (route === '/orders') return <p>Sign in to check your orders and saved drafts.</p>
  if (route === '/cart') return <p>Use your Crays account to check your shared cart across the Store, Coffee and Member.</p>
  if (route === '/checkout') return <p>Checkout is paused. You can still return to your shared cart.</p>
  return <p>{product ? 'Sign in to return to this item.' : 'Choose pickup or delivery and sign in with your Crays account.'}</p>
}
