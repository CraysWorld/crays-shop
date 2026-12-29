import {test} from 'node:test'
import assert from 'node:assert/strict'
import {projectRetailDirectory,searchStores} from '../src/directory.mjs'
const store={slug:'crays-retail-forest-city',name:'Crays Retail Forest City',country:'MY',
  timezone:'Asia/Kuala_Lumpur',fulfillment:'pickup',seller:'Crays Club Malaysia Sdn. Bhd.',sellerId:'3'}
const first={weekday:2,opensAt:'08:15',closesAt:'12:00'}
const point={counter:'Test counter',address:'Example street',postal:'00000',city:'Test city',hours:[first]}
const read=p=>projectRetailDirectory([{store:{...store,point:p},currency:'USD'}])

test('Search only published fields and keep the directory usable without pickup details',()=>{
  const listing=read({...point,internal:'hidden'})
  assert.deepEqual(listing[0].point,point)
  assert.equal(searchStores(listing,'hidden').length,0)
  for(const term of ['street','00000','counter','city example'])assert.equal(searchStores(listing,term).length,1)
  assert.equal(searchStores(read(undefined),'street').length,0)
  assert.equal(searchStores(read(undefined),'johor').length,1)
})
test('Keep split shifts separate and reject invalid or overlapping opening hours',()=>{
  const next={weekday:2,opensAt:'13:00',closesAt:'20:15'}
  assert.equal(read({...point,hours:[first,next]})[0].point.hours.length,2)
  for(const invalid of [{opensAt:'11:59'},{weekday:7},{closesAt:'25:00'},{opensAt:'20:15'}])
    assert.throws(()=>read({...point,hours:[first,{...next,...invalid}]}))
})

test('Validate the current pickup point separately from the public Forest City listing', async () => {
  const {checkPublicLocation} = await import('../scripts/public-location.mjs')
  const {readFile} = await import('node:fs/promises')
  const records = JSON.parse(await readFile(new URL('../src/locations.json', import.meta.url)))
  const menu = {store:{...store,point},currency:'USD'}
  const result = checkPublicLocation(menu, records)
  assert.deepEqual(result, checkPublicLocation({store,currency:'USD'}, records))
  assert.equal(Object.hasOwn(result,'point'), false)
  assert.deepEqual(read(point)[0].point,point)
  assert.throws(()=>checkPublicLocation({...menu,store:{...store,point:{...point,hours:[]}}},records))
  assert.throws(()=>checkPublicLocation(menu,[...records,records[0]]))
  assert.throws(()=>checkPublicLocation(menu,[{...result,deliveryMinor:0}]))
  assert.throws(()=>checkPublicLocation(menu,[{...result,point}]))
})
