import { readFileSync } from 'node:fs';
import { filterTools, PAGE_SIZE, parseRoute } from '../../site/assets/model.js';

export const catalog = JSON.parse(readFileSync(new URL('../../data/catalog.json', import.meta.url)));
export const { tools } = catalog;
export const firstPageCount = (length = tools.length) => Math.min(length, PAGE_SIZE);
export const matches = (criteria) => filterTools(tools, parseRoute('#/browse?' + criteria));
