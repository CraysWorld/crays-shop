import {test} from 'node:test'
import assert from 'node:assert/strict'
import {memberProduct} from '../src/member.ts'
import {browseHref,shopReturnView} from '../src/shop-return.mjs'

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

test('Category and navigation links carry only the delivery preference',()=>{
  const selected='?product='+sku+'&method=delivery&price=100&address=example&operation=cart.add'
  for(const source of ['/retail','/food','/drinks','/offers','/shop']){
    for(const section of ['food','drinks']){
      const browse='/retail?section='+section
      const next=browseHref('/'+section,source,selected)
      assert.equal(next,'/'+section+'?method=delivery')
      const target=browseHref(browse,'/'+section,new URL(next,'https://shop.invalid').searchParams)
      assert.equal(target,browse+'&method=delivery')
      assert.equal(view(next),target)
      assert.equal(browseHref(browse,source,'?method=pickup'),browse)
    }
    assert.equal(browseHref('/retail',source,selected),'/retail?method=delivery')
    for(const href of ['/cart','/checkout','/orders','/account','/stores','https://example.org/food']){
      assert.equal(browseHref(href,source,selected),href)
    }
  }
  assert.equal(browseHref('/retail','/checkout',selected),'/retail')
})

test('Account return preserves only the saved orders section on the orders page',()=>{
  assert.equal(view('/orders#drafts'),'/orders#drafts')
  assert.equal(view('/orders?quantity=2&orderId=1#drafts'),'/orders#drafts')
  for(const hash of ['#drafts-extra','#other','#drafts?quantity=2','#drafts/1','#drafts%20']){
    assert.equal(view('/orders'+hash),'/orders')
  }
  assert.equal(view('/cart#drafts'),'/cart')
  assert.equal(view('/retail#drafts'),'/retail')
})
