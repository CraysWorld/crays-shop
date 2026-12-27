import sharp from "sharp";
import {readFile, mkdir, writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {join} from 'node:path';

const assets = JSON.parse(await readFile(new URL('./media.json', import.meta.url)));
for (const [file, hash] of Object.entries(assets)) {
  const display = file.endsWith('.ttf');
  const font = display || file.endsWith('.woff') || file.endsWith('.woff2');
  const account = file.startsWith('avenir-');
  const folder = account ? 'public/__crays-account/v1/fonts' : font ? 'public/__crays-shop/fonts' : 'public/assets';
  const base = display ? process.env.SHOP_DISPLAY_FONTS || folder : account ? process.env.SHOP_ACCOUNT_FONTS || folder : font ? 'dependencies/'+(file.startsWith('inter-')?'inter':'bebas-neue')+'/files'
    : process.env.SHOP_MEDIA_DIR || folder;
  const data = await readFile(join(base,file));
  if (createHash('sha256').update(data).digest('hex') !== hash) throw Error('Media mismatch: '+file);
  await mkdir(folder,{recursive:true});
  if(base !== folder) await writeFile(join(folder,file),data);
  if(file.endsWith(".png")) {
    await sharp(data).webp({quality:86}).toFile(join(folder,file.replace(/\.png$/,".webp")));
  }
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

// Image assets only. Prices, stock and order data are read via Core GraphQL.
if(process.env.SHOP_RETAIL_IMAGES){
  const {basename}=await import('node:path');
  const menu=JSON.parse(await readFile(process.env.SHOP_RETAIL_MENU,'utf8'));
  const verified=createHash('sha256');
  const images=[];
  for(const {sku,image} of menu.products){
    if(!/^CRAYS-RETAIL-[A-Z0-9-]{1,100}$/.test(sku)||!/^[-a-z0-9_]+[.]webp$/i.test(image)||basename(image)!==image)
      throw Error('Invalid retail photo');
    const data=await readFile(join(process.env.SHOP_RETAIL_IMAGES,image));
    verified.update(sku.slice('CRAYS-RETAIL-'.length).toLowerCase()).update(data);
    images.push([image,data]);
  }
  if(images.length!==151||verified.digest('hex')!=='cbbc1f926f19ee329926583e3ea9709cf506bd892e1d261353c994a4d9a8af39')
    throw Error('Review changed retail photos before publishing');
  await mkdir('public/retail/images',{recursive:true});
  for(const [image,data] of images)await writeFile(join('public/retail/images',image),data);
}
