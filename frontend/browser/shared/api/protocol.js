const version = 'v2';
const vendor = 'application/vnd.tea-taster+json';
const accept = vendor;
const prefix = '/api/' + version + '/';
const endpoint = (path) => prefix + path;
const grant = (id) => 'tastings/' + id + '/sharing/';
const pattern = (path) => '**' + endpoint(path);
const matches = (path) => (url) => url.pathname === endpoint(path);

async function dataOf(response) {
  if (!response.ok()) throw Error('Fixture request failed with status ' + response.status());

  if (response.status() === 204) return null;

  if (response.headers()['content-type']?.split(';')[0] !== accept) {
    throw Error('Unexpected fixture response media');
  }

  const body = await response.json();

  if (!Object.hasOwn(body, 'data') || !body._links || !body._actions) {
    throw Error('Expected the negotiated representation');
  }

  return body.data;
}

module.exports = { version, vendor, accept, endpoint, pattern, matches, grant, dataOf };
