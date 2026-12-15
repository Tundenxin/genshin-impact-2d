const { cpSync, mkdirSync, readFileSync, writeFileSync } = require('node:fs');
const { join } = require('node:path');

const productionEndpoint = 'wss://genshin-impact-2d-coop.genshin-impact-2d.workers.dev/coop';
const configured = process.env.COOP_SERVER_URL?.trim() ?? productionEndpoint;
let endpoint = '';
if (configured) {
  const url = new URL(configured);
  if (url.protocol !== 'wss:' || url.username || url.password || url.search || url.hash ||
      url.pathname !== '/coop' || ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)) {
    throw new Error('COOP_SERVER_URL must be a public wss:// hostname with the /coop path.');
  }
  endpoint = url.href;
}

const output = join(__dirname, 'dist');
const html = readFileSync(join(__dirname, 'index.html'), 'utf8');
const coopMeta = /<meta name="coop-server" content="([^"]*)"\s*\/>/;
if (!coopMeta.test(html)) throw new Error('Missing coop-server meta tag in index.html.');

mkdirSync(output, { recursive: true });
for (const folder of ['assets', 'src']) cpSync(join(__dirname, folder), join(output, folder), { recursive: true });
const escapedEndpoint = endpoint.replaceAll('&', '&amp;').replaceAll('"', '&quot;');
writeFileSync(join(output, 'index.html'), html.replace(coopMeta, (_, previous) =>
  `<meta name="coop-server" content="${escapedEndpoint || previous}" data-external="true" />`));
