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
