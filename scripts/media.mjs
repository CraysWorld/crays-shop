import {readFile, mkdir, writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {join} from 'node:path';

const assets = JSON.parse(await readFile(new URL('./media.json', import.meta.url)));
for (const [file, hash] of Object.entries(assets)) {
  const font = file.endsWith('.woff') || file.endsWith('.woff2');
  const account = file.startsWith('avenir-');
  const folder = account ? 'public/__crays-account/v1/fonts' : font ? 'public/__crays-shop/fonts' : 'public/assets';
  const base = account ? process.env.SHOP_ACCOUNT_FONTS || folder : font ? 'dependencies/'+(file.startsWith('inter-')?'inter':'bebas-neue')+'/files'
    : process.env.SHOP_MEDIA_DIR || folder;
  const data = await readFile(join(base,file));
  if (createHash('sha256').update(data).digest('hex') !== hash) throw Error('Media mismatch: '+file);
  await mkdir(folder,{recursive:true});
  if(base !== folder) await writeFile(join(folder,file),data);
}

// Use the original Member presentation utility, without packaging the catalogue.
const browse = await readFile(process.env.SHOP_MEMBER_BROWSE || 'src/shop-browse.ts');
if (createHash('sha256').update(browse).digest('hex') !== 'd203398241be24a7f15519d7770c4ccb4c842c109155b3e8d7eb9b92babf5831')
  throw Error('Member browse utility changed. Check parity before building.');
if(process.env.SHOP_MEMBER_BROWSE) await writeFile('src/shop-browse.ts',browse);

// Compare public location fields only. No product, availability or customer
// record is copied into the storefront from this protected build input.
if(process.env.SHOP_RETAIL_MENU){
  const {projectRetailDirectory}=await import('../src/directory.mjs');
  const menu=JSON.parse(await readFile(process.env.SHOP_RETAIL_MENU,'utf8'));
  const published=JSON.parse(await readFile('src/locations.json','utf8'));
  const [location]=projectRetailDirectory([menu]);
  if(JSON.stringify(location)!==JSON.stringify(published.find(entry=>entry.slug===location.slug)))
    throw Error('Member retail location changed. Reconcile public location information.');
}
