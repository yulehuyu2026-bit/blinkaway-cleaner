import { readFile } from 'node:fs/promises';
import { dressLegal } from './legal.mjs';

export async function renderTerms(site) {
  const source = await readFile(new URL('../termsOfService.html', import.meta.url), 'utf8');
  return dressLegal(source, {
    site,
    page: 'terms',
    description: 'Terms of Service for BlinkAway Cleaner, an on-device duplicate and similar photo and video cleanup app. Last updated November 13, 2026.',
  });
}
