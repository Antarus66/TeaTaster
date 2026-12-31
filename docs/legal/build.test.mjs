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

test("every published privacy translation keeps the deletion contact at the link target", () => {
  const profile = documentSubstitutions(publicProfile(input));
  for (const locale of ["en", "ua", "cs"]) {
    const sources = publicSources();
    sources[locale].privacy.push("Unrelated paragraph");
    assert.throws(
      () => documentsFor(candidate, sources, profile),
      /Missing deletion contact/,
    );
  }
});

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

test("the rename preserves the original preview in all three languages", () => {
  for (const [version, name] of [["1.0.0", "Tea Taster"], ["1.0.1", "Tea Wheel"]]) {
    const notices = frontend.documents.filter(
      (doc) => doc.kind === "legal" && doc.version === version,
    );
    assert.equal(notices.length, 3);
    for (const doc of notices) assert.ok(doc.text.includes(name), doc.path);
  }
});

test("operator drafts cover each language without creating acceptance records", async () => {
  const { operatorDrafts } = await import("./operator-preview.mjs");
  const operator = read("../../deployment/operator.json");
  const plan = read("../../deployment/domain-plan.json");
  const local = readPublicIdentity({});
  assert.equal(plan.displayName, local.displayName);
  assert.equal(operator.rightsHolder, local.rightsHolder);
  assert.equal(operator.operator, local.operatorName);
  const { address } = operator;
  assert.ok(address?.trim());
  // Keep the historical draft checks meaningful after the first public release.
  const preview = (profile) => operatorDrafts(profile, "1.0.4");
  assert.throws(() => operatorDrafts(operator, "unknown"), /preview documents/);
  if (!metadata.preview) {
    assert.throws(() => operatorDrafts(operator), /preview documents/);
    assert.throws(() => operatorDrafts(operator, metadata.current), /preview documents/);
  } else {
    assert.equal(operatorDrafts(operator).length, 12);
  }
  assert.throws(() => preview({ ...operator, address: "" }));
  assert.equal(plan.host, "www.teawheel.com");
  assert.equal(plan.supportEmail, "support@teawheel.com");
  assert.equal(plan.privacyEmail, "privacy@teawheel.com");
  assert.throws(() => preview({ ...operator, origin: "https://teawheel.com" }));
  assert.throws(() => preview({ ...operator, supportEmail: "support@www.teawheel.com" }));
  const drafts = preview(operator);
  assert.equal(drafts.length, 12);
  assert.equal(new Set(drafts.map((d) => d.kind + d.language)).size, 12);
  for (const draft of drafts) {
    assert.deepEqual(Object.keys(draft).sort(), ["kind", "language", "text"]);
    const { kind, text, language } = draft;
    if (kind === "privacy") assert.ok(text.includes(plan.privacyEmail));
    assert.ok(text.includes(operator.operator), language + " " + kind);
    assert.doesNotMatch(text, /\{\w+\}|example\.invalid|Development operator/);
    if (kind === "legal") {
      for (const value of [operator.ico, operator.registry, address, operator.copyright,
        plan.privacyEmail, plan.supportEmail, plan.displayName, "https://" + plan.host]) assert.ok(text.includes(value), language);
    }
  }
});

test("the 1.0.2 snapshots reproduce the owner's complete review copy", () => {
  const notices = frontend.documents.filter((doc) => doc.version === "1.0.2");
  assert.equal(notices.length, 12);
  for (const doc of notices) {
    assert.equal(doc.preview, true);
    assert.equal(doc.requiresAcceptance, false);
  }
  const review = notices.map(({ language, kind, text }) =>
    "## DRAFT · " + language + " · " + kind + "\n\n" + text + "\n\n",
  ).join("");
  assert.equal(
    createHash("sha256").update(review).digest("hex"),
    "55233ab2f3d129029935108ae961206aa24953ca48669af277c2e6109cd21f9c",
  );
});

test("1.0.3 adds reporting instructions without changing terms or privacy", () => {
  const prior = frontend.documents.filter((row) => row.version === "1.0.2");
  assert.equal(prior.length, 12);
  for (const row of prior) {
    const next = frontend.documents.find(
      (candidate) =>
        candidate.version === "1.0.3" &&
        candidate.kind === row.kind &&
        candidate.locale === row.locale,
    );
    assert.equal(next.preview, true);
    assert.equal(next.requiresAcceptance, false);
    if (row.kind !== "legal") {
      assert.equal(next.text, row.text);
      continue;
    }
    assert.ok(next.text.startsWith(row.text + "\n\n"));
    const instructions = next.text.slice(row.text.length);
    assert.match(instructions, /support@teawheel\.com/);
    assert.match(instructions, /2011\/93/);
  }
});

test("1.0.4 changes only privacy text and preserves the preview boundary", () => {
  const rows = frontend.documents.filter((row) => row.version === "1.0.4");
  assert.equal(rows.length, 12);
  const cleanup = { en: "monthly cleanup", cs: "měsíčním úklidu", ua: "щомісячного очищення" };
  for (const row of rows) {
    assert.equal(row.preview, true);
    assert.equal(row.requiresAcceptance, false);
    const previous = frontend.documents.find(
      (doc) =>
        doc.version === "1.0.3" &&
        doc.locale === row.locale &&
        doc.kind === row.kind,
    );
    if (row.kind !== "privacy") {
      assert.equal(row.text, previous.text);
      continue;
    }
    const paragraphs = row.text.split("\n\n");
    for (const label of [
      "AWS", "Neon", "Databricks", "CloudFront",
      row.locale === "ua" ? "Франкфурт" : "Frankfurt",
      "THINline", "privacy@teawheel.com", "https://uoou.gov.cz",
      "Google", "GitHub", "Facebook", cleanup[row.locale],
    ]) {
      assert.ok(row.text.includes(label), row.locale + " missing " + label);
    }
    // Case retention and infrastructure expiry have separate starting events.
    assert.equal(paragraphs.filter((line) => /\b30\b.*\b90\b/.test(line)).length, 2);
    assert.match(row.text, /\b15\b.*\b14\b/);
  }
});
