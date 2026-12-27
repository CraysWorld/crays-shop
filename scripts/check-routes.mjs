import assert from 'node:assert/strict';
const origin='http://127.0.0.1:'+(process.env.SHOP_TEST_PORT||'39180');
const member='https://preview.d1n8ngocz28abe.amplifyapp.com';
const cases={

 '/receipts':'/personal/club#payments',
 '/support':'/personal/club#support','/contact-us':'/personal/club#support',
 '/store-feedback':'/personal/club#support',
};
async function check(path,dest){
 const res=await fetch(origin+path,{redirect:'manual',headers:{accept:'text/html'}});
 assert.equal(res.status,dest?307:404,path);
 assert.equal(res.headers.get('location'),dest?(dest.startsWith('/retail?')?dest:member+dest):null,path);
 await res.body?.cancel();
}
for(const [path,dest] of Object.entries(cases)) await check(path+'?returnTo=ignored',dest);
for(const path of ['/unknown-page','/shop/invalid','/shop/CRAYS-COFFEE-','/shop/CRAYS-RETAIL-ABC/b']) await check(path);
for(const file of [process.env.MEMBER_MENU,process.env.COFFEE_MENU].filter(Boolean)){
 const {readFile}=await import('node:fs/promises');
 const menu=JSON.parse(await readFile(file));
 const ids=new Set(menu.products.map(x=>x.sku));
 assert.equal(ids.size,menu.products.length);
 for(const id of ids){
   await check('/shop/'+id,'/retail?product='+id);
   if(id.startsWith('CRAYS-COFFEE-'))await check('/shop/'+id+'?method=delivery&section=coffee&quantity=2','/retail?product='+id+'&section=coffee&method=delivery');
 }
 console.log(ids.size,'distinct Member product routes');
}
console.log('Route checks passed');

for (const path of ['/orders','/cart','/checkout','/offers','/shop','/', '/account', '/en/account', '/food', '/drinks', '/stores', '/faq','/delivery','/returns','/imprint','/terms','/privacy','/contact','/retail']) {
 const res=await fetch(origin+path);
 assert.equal(res.status,200);
 const html=await res.text();
 assert(!html.includes('member.crays.world'),path);
 assert(!html.includes(member+'/#/personal/shop')&&!html.includes(member+'/personal/club#cart'),path);
 for(const local of ["/retail","/cart","/orders"])assert(html.includes('href="'+local+'"'),path);
 for (const suffix of ['/personal/club#support']) {
   assert(html.includes('href="'+member+suffix+'"'),path+' '+suffix);
 }
 if(path.endsWith('account')) {
   for(const suffix of ['/auth/login','/auth/login?screen_hint=signup','/work/auth/login'])
     assert(html.includes('href="'+member+suffix+'"'),suffix);
 }
}
console.log('Preview-only navigation and account links passed');
