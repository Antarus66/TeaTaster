// Imported by the Node 24 build as well as by the application.
type Business = Readonly<{ address: string; ico: string; registry: string }>;

export type PublicIdentity = Readonly<{
  displayName: string;
  origin: string;
  supportEmail: string;
  privacyEmail: string;
  operatorName: string;
  rightsHolder: string;
  business?: Business;
}>;

type Inputs = Readonly<Record<string, unknown>>;

const localOperator = 'Andrii Tarusin';
const local: PublicIdentity = Object.freeze({
  displayName: 'Tea Wheel',
  origin: 'http://localhost:8080',
  supportEmail: 'support@example.invalid',
  privacyEmail: 'privacy@example.invalid',
  operatorName: localOperator,
  rightsHolder: localOperator,
});

function text(value: unknown, key: string) {
  if (
    typeof value !== 'string' ||
    !value.trim() ||
    value !== value.trim() ||
    /[<>\r\n]/.test(value)
  ) {
    throw Error('Invalid public identity field: ' + key);
  }

  return value;
}

function validDomain(domain: string) {
  return (
    domain.length <= 253 &&
    !/(^|\.)(localhost|local|internal|example|invalid|test|example\.(com|org|net))$/i.test(
      domain,
    ) &&
    /\.[a-z]{2,63}$/i.test(domain) &&
    domain.split('.').every((label) => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(label))
  );
}

function email(value: unknown, key: string) {
  const address = text(value, key);
  const domain = address.split('@')[1];

  if (!/^[^\s@]+@[\w.-]+\.[a-z]{2,}$/i.test(address) || !validDomain(domain)) {
    throw Error('Invalid public identity field: ' + key);
  }

  return address;
}

function origin(value: unknown, gateway: string | undefined) {
  const raw = text(value, 'origin');
  let url: URL;

  try {
    url = new URL(raw);
  } catch {
    throw Error('Invalid public origin');
  }

  if (
    url.protocol !== 'https:' ||
    url.origin !== raw ||
    url.port ||
    !validDomain(url.hostname) ||
    (gateway !== undefined && raw !== gateway)
  ) {
    throw Error('Invalid or mismatched public origin');
  }

  return raw;
}

function business(source: Inputs) {
  const address = source.TEA_PUBLIC_BUSINESS_ADDRESS;
  const ico = source.TEA_PUBLIC_BUSINESS_ICO;
  const registry = source.TEA_PUBLIC_BUSINESS_REGISTRY;

  if (address === undefined && ico === undefined && registry === undefined) return {};

  if (typeof ico !== 'string' || !/^\d{8}$/.test(ico)) throw Error('Invalid business IČO');

  return {
    business: Object.freeze({
      address: text(address, 'address'),
      ico,
      registry: text(registry, 'registry'),
    }),
  };
}

function publicFields(source: Inputs) {
  return {
    TEA_PUBLIC_DISPLAY_NAME: source.TEA_PUBLIC_DISPLAY_NAME,
    TEA_PUBLIC_ORIGIN: source.TEA_PUBLIC_ORIGIN,
    TEA_PUBLIC_SUPPORT_EMAIL: source.TEA_PUBLIC_SUPPORT_EMAIL,
    TEA_PUBLIC_PRIVACY_EMAIL: source.TEA_PUBLIC_PRIVACY_EMAIL,
    TEA_PUBLIC_OPERATOR_NAME: source.TEA_PUBLIC_OPERATOR_NAME,
    TEA_PUBLIC_RIGHTS_HOLDER: source.TEA_PUBLIC_RIGHTS_HOLDER,
    TEA_PUBLIC_BUSINESS_ADDRESS: source.TEA_PUBLIC_BUSINESS_ADDRESS,
    TEA_PUBLIC_BUSINESS_ICO: source.TEA_PUBLIC_BUSINESS_ICO,
    TEA_PUBLIC_BUSINESS_REGISTRY: source.TEA_PUBLIC_BUSINESS_REGISTRY,
  };
}

export function publicBuildSnapshot(source: Readonly<Record<string, string | undefined>>) {
  const fields = publicFields(source);
  readPublicIdentity(fields, source.PUBLIC_ORIGIN);

  return JSON.stringify(fields);
}

export function readPublicIdentity(source: Inputs, expectedOrigin?: string): PublicIdentity {
  if (
    expectedOrigin === undefined &&
    Object.values(publicFields(source)).every((value) => value === undefined)
  ) {
    return local;
  }

  return Object.freeze({
    displayName: text(source.TEA_PUBLIC_DISPLAY_NAME, 'displayName'),
    origin: origin(source.TEA_PUBLIC_ORIGIN, expectedOrigin),
    supportEmail: email(source.TEA_PUBLIC_SUPPORT_EMAIL, 'supportEmail'),
    privacyEmail: email(source.TEA_PUBLIC_PRIVACY_EMAIL, 'privacyEmail'),
    operatorName: text(source.TEA_PUBLIC_OPERATOR_NAME, 'operatorName'),
    rightsHolder: text(source.TEA_PUBLIC_RIGHTS_HOLDER, 'rightsHolder'),
    ...business(source),
  });
}

export function documentSubstitutions(profile: PublicIdentity) {
  const { displayName, origin, supportEmail, privacyEmail, operatorName, rightsHolder, business } =
    profile;
  return Object.freeze({
    displayName,
    origin,
    supportEmail,
    privacyEmail,
    operatorName,
    rightsHolder,
    ...(business && { address: business.address, ico: business.ico, registry: business.registry }),
  });
}
