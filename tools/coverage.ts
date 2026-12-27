import { readFileSync } from 'node:fs';
import * as RAC from 'react-aria-components';
import { registry } from '../packages/redrick-react/src/registry.ts';

const allowlist = JSON.parse(readFileSync(new URL('./coverage.allowlist.json', import.meta.url), 'utf8')) as Record<
  string,
  string
>;

const exported = Object.keys(RAC).filter((name) => /^[A-Z]/.test(name));
const wrapped = new Set(registry.flatMap((family) => family.rac));
const missing = exported.filter((name) => !wrapped.has(name) && !(name in allowlist));
const stale = [...new Set(registry.flatMap((family) => family.rac))].filter((name) => !exported.includes(name));

const tested = registry.filter((family) => family.status === 'tested').length;
const built = registry.filter((family) => family.status === 'built').length;

console.log(
  `coverage: ${registry.length}/${registry.length} families built (${tested} tested, ${built} built) · RAC exports ${exported.length} · allowlisted ${Object.keys(allowlist).length}`,
);

if (missing.length || stale.length) {
  if (missing.length) {
    console.error(`\nunstyled RAC exports (wrap them or allowlist with a reason):\n${missing.join('\n')}`);
  }
  if (stale.length) {
    console.error(`\nregistry wraps exports that no longer exist:\n${stale.join('\n')}`);
  }
  process.exit(1);
}

console.log('coverage gate: ok');
