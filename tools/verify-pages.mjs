/**
 * Did it go live? Asked of the site, not of the push.
 *
 * `[deploy] pushed to gh-pages` is a statement about a git remote. Pages builds from that branch on its own clock, so for
 * about a minute after a successful push the live site still serves the previous release — which is exactly how 0.25.1 looked
 * released while the site was a version behind. This polls two authorities until they both agree:
 *
 *   - the build Pages says it made from the commit we pushed, once it is `built` and not `building`;
 *   - the page itself, once the version the release claims appears in the HTML that is served.
 *
 *   node tools/verify-pages.mjs --version 0.26.0 [--sha <gh-pages commit>] [--timeout 420]
 *
 * The GitHub API read is skipped with `--no-api` when there is no token to read it with; the page check alone is still the one
 * that matters to a reader.
 */
const argv = process.argv.slice(2);
const flag = (name, fallback) => {
  const index = argv.indexOf(`--${name}`);
  return index === -1 ? fallback : argv[index + 1];
};
const has = (name) => argv.includes(`--${name}`);

const version = flag('version');
const sha = flag('sha');
const base = flag('url', 'https://patricktabar.github.io/redrick');
const timeout = Number(flag('timeout', '420'));
const token = process.env.GITHUB_TOKEN;
const repository = process.env.GITHUB_REPOSITORY;

if (!version) {
  console.error('[verify] --version is required: the point is to say which version went live');
  process.exit(1);
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const started = Date.now();

async function pagesBuild() {
  if (has('no-api') || !token || !repository) return null;
  const response = await fetch(`https://api.github.com/repos/${repository}/pages/builds/latest`, {
    headers: {
      authorization: `Bearer ${token}`,
      accept: 'application/vnd.github+json',
    },
  });
  if (!response.ok) return null;
  return response.json();
}

async function servedVersion() {
  const response = await fetch(`${base}/index.html?cb=${Date.now()}`, { cache: 'no-store' });
  if (!response.ok) return { status: response.status, has: false };
  const html = await response.text();
  return { status: response.status, has: html.includes(version) };
}

for (;;) {
  const build = await pagesBuild();
  const buildOk = build ? build.status === 'built' && (!sha || build.commit === sha) : true;
  const page = await servedVersion();
  const elapsed = Math.round((Date.now() - started) / 1000);

  if (buildOk && page.has) {
    console.log(`[verify] ${version} is live at ${base} after ${elapsed}s`);
    if (build) console.log(`[verify] Pages build ${build.commit?.slice(0, 9)} is ${build.status}`);
    process.exit(0);
  }

  if (elapsed > timeout) {
    console.error(`[verify] gave up after ${elapsed}s`);
    if (build) console.error(`  Pages build: ${build.status} at ${build.commit?.slice(0, 9)}, wanted built at ${sha?.slice(0, 9)}`);
    console.error(`  served ${base}/index.html: HTTP ${page.status}, ${page.has ? 'has' : 'does not have'} ${version}`);
    process.exit(1);
  }

  await sleep(15000);
}
