const version = process.env.TEA_API_VERSION ?? 'v1';

if (!['v1', 'v2'].includes(version)) throw Error('Expected TEA_API_VERSION v1 or v2');

const negotiated = version === 'v2';
const vendor = 'application/vnd.tea-taster+json';
const accept = negotiated ? vendor : 'application/json';
const prefix = '/api/' + version + '/';
const endpoint = (path) => prefix + path;
const grant = (id) => 'tastings/' + id + (negotiated ? '/sharing/' : '/share/');
const pattern = (path) => '**' + endpoint(path);
const matches = (path) => (url) => url.pathname === endpoint(path);

async function dataOf(response) {
  if (!response.ok()) throw Error('Fixture request failed with status ' + response.status());

  if (response.status() === 204) return null;

  if (response.headers()['content-type']?.split(';')[0] !== accept) {
    throw Error('Unexpected fixture response media');
  }

  const body = await response.json();

  if (!negotiated) return body;

  if (!Object.hasOwn(body, 'data') || !body._links || !body._actions) {
    throw Error('Expected the negotiated representation');
  }

  return body.data;
}

module.exports = { version, negotiated, vendor, accept, endpoint, pattern, matches, grant, dataOf };
