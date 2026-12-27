import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {currentPickupOffer,readStoreMenu} from '../src/core-commerce.js';

const {store,currency}=JSON.parse(await readFile(process.env.SHOP_RETAIL_MENU,'utf8'));
const valid={source:'vendure',pricesApproved:true,store,currency,products:[]};
let candidate=valid;
globalThis.location={origin:'https://shop.invalid'};
globalThis.fetch=async (url,options)=>{
  assert.equal(url,'/api/graphql');
  const {input}=JSON.parse(options.body).variables;
  assert.equal(input.sharedStoreSlug,store.slug);
  return Response.json({data:{clubMemberOwnCommerce:{
    schema:'crays.member.retail-menu.v1',payloadJson:JSON.stringify(candidate)
  }}});
};
for(const section of [null,'food','drinks','coffee']){
  candidate=valid;
  assert.deepEqual(await readStoreMenu(store.slug,section),valid);
  for(const [key,value] of Object.entries({
    slug:'crays-coffee-forest-city',name:'Other',sellerId:'2',seller:'Other',
    timezone:'Europe/Berlin',country:'SG',fulfillment:'shipment'
  })){
    candidate={...valid,store:{...store,[key]:value}};
    await assert.rejects(readStoreMenu(store.slug,section),/UNAVAILABLE|mismatch|Invalid retail/);
    delete candidate.store[key];
    await assert.rejects(readStoreMenu(store.slug,section),/UNAVAILABLE|mismatch|Invalid retail/);
  }
  for(const change of [{currency:'EUR'},{source:'file'},{pricesApproved:false}]){
    candidate={...valid,...change};
    await assert.rejects(readStoreMenu(store.slug,section),/UNAVAILABLE/);
  }
}
console.log('PASS four sections, verified empty menu and 68 rejected context changes. Isolated client test.');

const now=Date.now();
const expiry=new Date(now+10000).toISOString();
for(const family of ['COFFEE','RETAIL']){
  const sku='CRAYS-'+family+'-TEST';
  const offer={validUntil:expiry,...(family==='COFFEE'?{pickupStore:store.slug}:{})};
  assert.equal(currentPickupOffer({sku,offer},store.slug,now),offer);
  assert.equal(currentPickupOffer({sku,offer},store.slug,now+10000),null);
  for(const validUntil of ['invalid',null,now+10000]){
    assert.equal(currentPickupOffer({sku,offer:{...offer,validUntil}},store.slug,now),null);
  }
  assert.equal(currentPickupOffer({sku,offer:{...offer,pickupStore:'crays-coffee-forest-city'}},store.slug,now),null);
  const legacy={};
  assert.equal(currentPickupOffer({sku,offer:legacy},store.slug,now),family==='RETAIL'?legacy:null);
}
console.log('PASS expiry, missing release and wrong pickup store.');
