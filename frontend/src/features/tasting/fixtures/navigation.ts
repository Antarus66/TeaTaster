export const media = 'application/vnd.tea-taster+json';
export const owner = '23acdd77-5a8d-4c28-92cb-1256585286b9';
export const href = (path: string) => ({ href: '/api/v2/' + path });

export function post(path: string, input: string) {
  return {
    ...href(path),
    input,
    type: 'application/json',
    method: 'POST',
    requires: ['csrf'],
    values: {},
  };
}

export function sessionData(id = owner) {
  return {
    user: {
      id,
      name: 'Owner',
      membership: { key: 'free', name: 'Free', benefits: [], ends_at: null, fallback: null },
      premium_styles: false,
      role: 'member',
      image: null,
    },
    csrf: 'proof',
  };
}

export function session(id = owner) {
  return Response.json(
    {
      data: sessionData(id),
      _links: {
        'current-wheel': href('wheels/current/'),
        wheel: href('wheels/{id}/'),
        terms: href('account/terms/'),
        account: href('account/'),
        membership: href('membership/'),
        'tea-types': href('tea-types/'),
        teas: href('teas/{?archived}'),
        tasting: href('tastings/{id}/'),
        timeline: href('tastings/{?aroma,end,name,page,producer,rating,start,type,zone}'),
        trash: href('trash/'),
      },
      _actions: {
        'create-tea': post('teas/', 'create-tea'),
        'save-tasting': post('tastings/', 'save-tasting'),
        'sign-out': { ...post('session/', 'sign-out'), type: 'none', method: 'DELETE' },
      },
    },
    { headers: { 'Content-Type': media } },
  );
}
