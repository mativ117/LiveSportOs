import { readFile } from 'node:fs/promises';
import { validateCatalog } from './catalog.mjs';

const path = new URL('../public/data/catalog.json', import.meta.url);

try {
  const { events, guides } = validateCatalog(JSON.parse(await readFile(path, 'utf8')));
  console.log(`Catalogue valide · ${events.length} rencontres · ${guides.length} guides`);
} catch (error) {
  console.error(`Catalogue invalide · ${error.message}`);
  process.exitCode = 1;
}
