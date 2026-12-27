import {projectRetailDirectory,searchStores} from '../src/directory.mjs';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const menu=JSON.parse(await readFile(process.env.SHOP_RETAIL_MENU,'utf8'));
const records=JSON.parse(await readFile('src/locations.json','utf8'));
const [first]=projectRetailDirectory([menu]);
assert.deepEqual(first,records.find(s=>s.slug===first.slug));
assert.equal(first.deliveryMinor,350);
for(const query of ['Forest City','forest','Malaysia','joHOR','MY','fôrest   city','retail city'])
  assert(searchStores(records,query).includes(records.find(s=>s.slug===first.slug)));
assert.deepEqual(searchStores([first],'Berlin'),[]);
for(const [field,value] of Object.entries({country:'SG',seller:'Other',name:'Other',sellerId:'2',timezone:'Europe/Berlin',fulfillment:'shipment'}))
 assert.throws(()=>projectRetailDirectory([{...menu,store:{...menu.store,[field]:value}}]));
assert.throws(()=>projectRetailDirectory([{...menu,currency:'EUR'}]));
assert.throws(()=>projectRetailDirectory([menu,menu]));
const alternate={currency:'EUR',store:{slug:'crays-retail-example',name:'Example',country:'DE',timezone:'Europe/Berlin',seller:'Example',fulfillment:'pickup'}};
const other=projectRetailDirectory([menu,alternate])[1];
assert.equal(other.deliveryMinor,null);
assert.deepEqual(searchStores([first,other],'Germany'),[other]);
console.log('Member location, search, store separation and delivery scope OK');
