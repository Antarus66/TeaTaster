// Synthetic identities and choices must satisfy the same format as Django's UUIDs.
const choiceId = (index) => 'aa525161-5007-408c-aed0-' + String(index).padStart(12, '0');

function session(name, extra = {}) {
  const user = {
    id: '2276aa51-3371-40c4-80e7-3466f7198b1c',
    membership: extra.premium_styles
      ? {
          key: 'lover',
          name: 'Tea Lover',
          benefits: ['premium_wheels'],
          ends_at: null,
          fallback: null,
        }
      : { key: 'free', name: 'Free', benefits: [], ends_at: null, fallback: null },
    premium_styles: false,
    role: 'member',
    image: null,
    name,
    ...extra,
  };
  return { user, csrf: 'fixture' };
}

const sampleWheel = {
  id: 1,
  revision: 2,
  published: '2026-01-02T03:04:05Z',
  root: {
    color: 'white',
    children: [
      { kind: 'leaf', id: choiceId(1), en: 'Lemon', ua: 'Лимон', cs: 'Citron', color: '' },
    ],
  },
};

module.exports = { session, choiceId, sampleWheel };
