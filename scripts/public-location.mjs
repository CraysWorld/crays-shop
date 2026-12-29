import {isDeepStrictEqual} from 'node:util'
import {projectRetailDirectory} from '../src/directory.mjs'

// Validate the whole response first. Pickup counters and hours are read at
// runtime and must never be embedded into the public contact directory.
export function checkPublicLocation(menu, published) {
  const [{point, ...location}] = projectRetailDirectory([menu])
  const matches = published.filter(entry => entry.slug === location.slug)
  if (matches.length !== 1 || !isDeepStrictEqual(location, matches[0])) {
    throw Error('Member retail location changed. Reconcile public location information.')
  }
  return location
}
