import { readFile } from 'node:fs/promises';
import { dressLegal } from './legal.mjs';

export async function renderPolicy(site) {
  const source = await readFile(new URL('../privacy-en.html', import.meta.url), 'utf8');
  return dressLegal(source, {
    site,
    page: 'privacy',
    description: 'Privacy Policy for BlinkAway Cleaner, an on-device photo and video cleanup app. Last updated November 10, 2026.',
  });
}
