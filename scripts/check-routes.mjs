import assert from 'node:assert/strict';
const origin='http://127.0.0.1:39180';
const member='https://member.crays.world';
const cases={
 '/cart':'/personal/club#cart','/checkout':'/personal/club#cart',
 '/receipts':'/personal/club#payments','/orders':'/personal/club#payments',
 '/support':'/personal/club#support','/contact-us':'/personal/club#support',
 '/store-feedback':'/personal/club#support','/offers':'/#/personal/shop','/shop':'/#/personal/shop',
};
async function check(path,dest){
 const res=await fetch(origin+path,{redirect:'manual',headers:{accept:'text/html'}});
 assert.equal(res.status,dest?307:404,path);
 assert.equal(res.headers.get('location'),dest?member+dest:null,path);
 await res.body?.cancel();
}
for(const [path,dest] of Object.entries(cases)) await check(path+'?returnTo=ignored',dest);
for(const path of ['/unknown-page','/shop/invalid','/shop/CRAYS-COFFEE-ONE','/shop/CRAYS-RETAIL-ABC/b']) await check(path);
if(process.env.MEMBER_MENU) {
 const {readFile}=await import('node:fs/promises');
 const menu=JSON.parse(await readFile(process.env.MEMBER_MENU));
 const ids=new Set(menu.products.map(x=>x.sku));
 assert.equal(ids.size,menu.products.length);
 for(const id of ids) await check('/shop/'+id,'/#/personal/shop/'+id);
 console.log(ids.size,'distinct Member product routes');
}
console.log('Route checks passed');
