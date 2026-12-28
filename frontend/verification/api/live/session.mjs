// Adapt Node fetch to the same-origin browser contract. No request goes to an identity provider.
export function createSession(origin) {
  const fetchLocal = globalThis.fetch;
  const cookies = new Map();
  const document = {
    get cookie() {
      return [...cookies].map(([key, value]) => key + '=' + value).join('; ');
    },
  };

  async function send(path, options = {}, anonymous = false) {
    const url = new URL(path, origin);

    if (url.origin !== origin) throw Error('Expected the disposable gateway');

    const response = await fetchLocal(url, {
      ...options,
      redirect: 'manual',
      signal: AbortSignal.timeout(10000),
      headers: { ...options.headers, ...(!anonymous && { Cookie: document.cookie }) },
    });

    if (!anonymous) {
      for (const cookie of response.headers.getSetCookie()) {
        const [pair] = cookie.split(';');
        const index = pair.indexOf('=');
        cookies.set(pair.slice(0, index), pair.slice(index + 1));
      }
    }

    return response;
  }

  async function login(csrf, purpose, provider = 'github') {
    const redirect = await send('/accounts/' + provider + '/login/', {
      method: 'POST',
      body: new URLSearchParams({
        csrfmiddlewaretoken: csrf,
        ...(purpose ? { next: '/account', purpose } : { next: '/' }),
      }),
    });
    const params = new URL(redirect.headers.get('location')).searchParams;
    const callback = new URL(params.get('redirect_uri'));
    callback.searchParams.set('state', params.get('state'));
    callback.searchParams.set('code', 'fixture');
    const result = await send(callback);

    if (result.status !== 302 || (purpose && result.headers.get('location') !== '/account')) {
      throw Error('Check disposable OAuth setup');
    }
  }

  return { document, send, login };
}
