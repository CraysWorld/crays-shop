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
