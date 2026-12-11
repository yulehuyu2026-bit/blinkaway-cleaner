import { readFile } from 'node:fs/promises';
import { dressLegal } from './legal.mjs';

export async function renderPolicy(site) {
  const source = await readFile(new URL('../privacy-en.html', import.meta.url), 'utf8');
  return dressLegal(source, {
    site,
    page: 'privacy',
    description: 'BlinkAway Cleaner privacy policy: all photo and video analysis happens on your iPhone. No account, no server, no tracking.',
  });
}
