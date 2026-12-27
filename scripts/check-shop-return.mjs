import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {shopReturnView,retailView,inSection} from "../src/shop-return.mjs";

const view = path => shopReturnView(new URL(path,"http://localhost:8990"));
assert.equal(view("/cart?quantity=5"),"/cart");
assert.equal(view("/checkout?buy=true#submit"),"/checkout");
assert.equal(view("/retail?method=delivery&method=pickup"),"/retail?method=delivery");
assert.equal(view("/retail?section=drinks&section=food"),"/retail");
assert.equal(view("/retail?product=unknown&returnTo=/cart"),"/retail");
assert.equal(view("/shop?method=delivery&section=food"),"/retail?section=food&method=delivery");
if(process.env.MEMBER_MENU) {
  const {products}=JSON.parse(await readFile(process.env.MEMBER_MENU));
  const counts={food:0,drinks:0};
  for(const {sku,category} of products){
    assert.notEqual(inSection(category,"drinks"),inSection(category,"food"));
    const section=inSection(category,"drinks")?"drinks":"food";
    counts[section]++;
    for(const delivery of [false,true]){
      const product=retailView(sku,section,delivery);
      const selection="?section="+section+(delivery?"&method=delivery":"");
      assert.equal(product,"/retail?product="+sku+"&"+selection.slice(1));
      assert.equal(view(product),product);
      assert.equal(retailView(null,section,delivery),"/retail"+selection);
    }
  }
  assert(counts.food&&counts.drinks);
  console.log(counts);
}
console.log("Shop navigation checks passed");
