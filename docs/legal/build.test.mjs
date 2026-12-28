import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { test } from "node:test";
import assert from "node:assert/strict";
import { documentSubstitutions, readPublicIdentity } from "../../frontend/src/shared/constants/publicProfile.ts";
import { documentsFor, preserve, publicProfile } from "./build.mjs";

const read = (file) => JSON.parse(readFileSync(new URL(file, import.meta.url)));
const metadata = read("./manifest.json");
const frontend = read("../../frontend/src/shared/models/notices/manifest.json");
const backend = read("../../backend/tea/features/accounts/notices.json");
const release = read("./releases.json").releases.find(
  (entry) => entry.version === "1.0.0",
);
const translated = () =>
  Object.fromEntries(
    ["en", "ua", "cs"].map((locale) => [
      locale,
      read("./1.0.0/" + locale + ".json"),
    ]),
  );
const fields = {
  displayName: "Service",
  operatorName: "Operator",
  origin: "https://demo.cz",
  supportEmail: "support@demo.cz",
  privacyEmail: "help@demo.cz",
  rightsHolder: "Author",
};

test("both contexts and each exact rendered UTF-8 digest match", () => {
  assert.deepEqual(metadata, backend);
  assert.equal(
    metadata.documents.filter((row) => row.version === release.version).length,
    12,
  );
  const entries = frontend.documents.map(({ text, ...row }) => {
    assert.equal(createHash("sha256").update(text).digest("hex"), row.digest);
    assert.equal(
      new Date(row.effectiveAt).toISOString().replace(".000Z", "Z"),
      row.effectiveAt,
    );
    assert.equal(row.language, row.locale === "ua" ? "uk" : row.locale);
    assert.equal(
      row.path,
      "/" + row.kind + "?lang=" + row.language + "&version=" + row.version,
    );
    return row;
  });
  assert.deepEqual(entries, backend.documents);
});

test("rejects missing translations, placeholders, markup and unreviewed links", () => {
  const partial = translated();
  delete partial.ua;
  assert.throws(() => documentsFor(release, partial, fields));
  for (const text of [
    "<script>",
    "See {privateField}",
    "https://unapproved.invalid",
    "HTTPS://unapproved.invalid",
    "TODO",
    "",
  ]) {
    const change = translated();
    change.cs.terms[1] = text;
    assert.throws(() => documentsFor(release, change, fields));
  }
});

test("new versions retain previous content at its original path", () => {
  const previous = { documents: documentsFor(release, translated(), fields) };
  const next = documentsFor({ ...release, version: "1.1.0" }, translated(), {
    ...fields,
    displayName: "New",
  });
  assert.throws(() => preserve(previous, { documents: next }));
  preserve(previous, { documents: [...previous.documents, ...next] });
  assert.throws(() =>
    preserve(previous, {
      documents: documentsFor(release, translated(), {
        ...fields,
        displayName: "New",
      }),
    }),
  );
});

const candidate = { ...release, version: "2.0.0", preview: false };
const input = {
  TEA_PUBLIC_DISPLAY_NAME: "Service",
  TEA_PUBLIC_ORIGIN: "https://demo.cz",
  TEA_PUBLIC_SUPPORT_EMAIL: "help@demo.cz",
  TEA_PUBLIC_PRIVACY_EMAIL: "help@demo.cz",
  TEA_PUBLIC_OPERATOR_NAME: "Author",
  TEA_PUBLIC_RIGHTS_HOLDER: "Author",
};
const business = {
  TEA_PUBLIC_BUSINESS_ADDRESS: "Public address",
  TEA_PUBLIC_BUSINESS_ICO: "00001234",
  TEA_PUBLIC_BUSINESS_REGISTRY: "Public registry",
};

function publicSources(registered = false) {
  const sources = translated();
  for (const [locale, source] of Object.entries(sources)) {
    // Replace the entire preview-only paragraph with inert local test text.
    source.privacy[6] = locale + " {privacyEmail}";
    if (registered) source.legal.push("{address} {ico} {registry}");
    else source.legal[1] = locale + " {displayName} {operatorName} {origin}";
  }
  return sources;
}

test("the public allowlist accepts only complete profiles with optional business details", () => {
  for (const registered of [false, true]) {
    const data = registered ? { ...input, ...business } : input;
    const profile = publicProfile(data);
    assert.equal(Boolean(profile.business), registered);
    const rows = documentsFor(
      candidate,
      publicSources(registered),
      documentSubstitutions(profile),
    );
    assert.equal(rows.length, 12);
    for (const row of rows.filter((entry) => entry.kind === "legal")) {
      assert.equal(
        row.text.includes(business.TEA_PUBLIC_BUSINESS_ICO),
        registered,
      );
    }
    assert.throws(() => publicProfile({ ...data, privateDetail: "private" }));
  }
  assert.throws(() => publicProfile({}));
  assert.throws(() =>
    publicProfile({ ...input, TEA_PUBLIC_BUSINESS_ICO: "00000000" }),
  );
  assert.throws(() =>
    publicProfile({ ...input, TEA_PUBLIC_PRIVACY_EMAIL: "a@example.invalid" }),
  );
});

test("each language must replace preview claims and name both contacts and owners", () => {
  const profile = documentSubstitutions(publicProfile(input));
  for (const locale of ["en", "ua", "cs"]) {
    const preview = publicSources();
    preview[locale].privacy = translated()[locale].privacy;
    assert.throws(() => documentsFor(candidate, preview, profile), /Fixture/);
    for (const name of ["privacyEmail", "rightsHolder"]) {
      const missing = publicSources();
      missing[locale].legal = missing[locale].legal.map((paragraph) =>
        paragraph.replace("{" + name + "}", ""),
      );
      assert.throws(
        () => documentsFor(candidate, missing, profile),
        /Missing public identity/,
      );
    }
  }
  for (const locale of ["ua", "cs"]) {
    const businessClaim = publicSources();
    businessClaim[locale].legal = translated()[locale].legal;
    assert.throws(
      () => documentsFor(candidate, businessClaim, profile),
      /Business claim/,
    );
  }
});

test("all three preview inventories include the same deadlines, disclosures and storage keys", () => {
  for (const { privacy, terms, cookies } of Object.values(translated())) {
    const periods = (blocks) => blocks.join(" ").match(/\b\d+\b/g);
    assert.deepEqual(periods(privacy), ["30", "30", "90", "30"]);
    assert.deepEqual(periods(cookies), ["14", "364", "30"]);
    for (const name of [
      "Google",
      "Facebook",
      "GitHub",
      "{privacyEmail}",
      "https://uoou.gov.cz",
    ]) {
      assert.ok(privacy.join(" ").includes(name), name);
    }
    assert.ok(terms.join(" ").includes("https://coi.gov.cz"));
    for (const key of [
      "sessionid",
      "csrftoken",
      "tea.language",
      "tea.details",
      "tea.wheel-labels",
      "tea.drafts",
    ]) {
      assert.ok(cookies.join(" ").includes(key), key);
    }
  }
});

test("historical acceptance metadata and digests are immutable even with the same path", () => {
  for (const patch of [
    { digest: "0".repeat(64) },
    { effectiveAt: "2026-12-27T00:00:00Z" },
    { requiresAcceptance: false },
    { preview: false },
  ]) {
    const copy = structuredClone(metadata);
    Object.assign(
      copy.documents.find(
        (entry) => entry.kind === "terms" && entry.version === "1.0.0",
      ),
      patch,
    );
    assert.throws(() => preserve(metadata, copy), /changed or removed/);
  }
});

test("planned contacts render in every preview without approving a release", () => {
  const plan = read("../../deployment/domain-plan.json");
  const operator = read("../../deployment/operator.json");
  assert.equal(plan.preview, true);
  assert.equal(plan.displayName, readPublicIdentity({}).displayName);
  const identity = publicProfile({
    TEA_PUBLIC_DISPLAY_NAME: plan.displayName,
    TEA_PUBLIC_ORIGIN: "https://" + plan.host,
    TEA_PUBLIC_SUPPORT_EMAIL: plan.supportEmail,
    TEA_PUBLIC_PRIVACY_EMAIL: plan.privacyEmail,
    TEA_PUBLIC_OPERATOR_NAME: operator.operator,
    TEA_PUBLIC_RIGHTS_HOLDER: operator.rightsHolder,
    TEA_PUBLIC_BUSINESS_ICO: operator.ico,
    TEA_PUBLIC_BUSINESS_REGISTRY: operator.registry,
    TEA_PUBLIC_BUSINESS_ADDRESS: "TEST ADDRESS",
  });
  const translations = translated();
  for (const [locale, text] of Object.entries(translations)) {
    text.legal.splice(2, 0, plan.registrationParagraph[locale]);
  }
  const inputs = documentSubstitutions(identity);
  const docs = documentsFor(release, translations, inputs);
  assert.equal(docs.length, 12);
  for (const doc of docs) {
    assert.equal(doc.preview, true);
    if (doc.kind === "legal") {
      for (const value of Object.values(inputs)) {
        assert.ok(doc.text.includes(value), doc.locale);
      }
    }
    if (doc.kind === "privacy") {
      assert.ok(doc.text.includes(plan.privacyEmail), doc.locale);
    }
  }
});

test("the rename preserves the original preview in all three languages", () => {
  for (const [version, name] of [["1.0.0", "Tea Taster"], ["1.0.1", "Tea Wheel"]]) {
    const notices = frontend.documents.filter(
      (doc) => doc.kind === "legal" && doc.version === version,
    );
    assert.equal(notices.length, 3);
    for (const doc of notices) assert.ok(doc.text.includes(name), doc.path);
  }
});
