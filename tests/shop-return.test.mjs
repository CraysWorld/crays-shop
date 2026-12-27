import {test} from 'node:test'
import assert from 'node:assert/strict'
import {memberProduct} from '../src/member.ts'
import {shopReturnView} from '../src/shop-return.mjs'

const sku='CRAYS-RETAIL-TEST'
const view=path=>shopReturnView(new URL(path,'https://shop.invalid'))

test('A direct product link survives the account round trip with its category and method',()=>{
  for(const section of ['food','drinks']){
    for(const method of ['pickup','delivery']){
      const path=memberProduct(sku,{section,method})
      assert.equal(path,'/retail?product='+sku+'&section='+section+(method==='delivery'?'&method=delivery':''))
      assert.equal(view(path),path)
    }
    assert.equal(view('/'+section),'/retail?section='+section)
    assert.equal(view('/'+section+'?method=delivery'),'/retail?section='+section+'&method=delivery')
  }
})

test('Path SKU wins and login conveys only a view, never an order',()=>{
  const path=memberProduct(sku,{product:'CRAYS-RETAIL-OTHER',section:['food','drinks'],
    method:['delivery','pickup'],quantity:'2',price:'12',returnTo:'/checkout'})
  assert.equal(path,'/retail?product='+sku+'&method=delivery')
  assert.equal(view(path+'&quantity=2&address=example&operation=cart.add'),path)
  assert.equal(memberProduct('invalid'),null)
})

test('Account return keeps only the requested cart, account history or store view',()=>{
  for(const path of ['/cart','/checkout','/orders','/stores','/find-a-store']){
    assert.equal(view(path+'?orderId=1&operation=checkout'),path)
  }
})
