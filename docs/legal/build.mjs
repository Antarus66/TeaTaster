import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import {
  documentSubstitutions,
  readPublicIdentity,
} from "../../frontend/src/shared/constants/publicProfile.ts";

const root = fileURLToPath(new URL("../..", import.meta.url));
const file = (name) => resolve(root, name);
const source = (name) =>
  JSON.parse(readFileSync(file("docs/legal/" + name), "utf8"));
const kinds = ["terms", "privacy", "cookies", "legal"];
const languages = { en: "en", ua: "uk", cs: "cs" };
const json = (value) => JSON.stringify(value, null, 2) + "\n";
const digest = (value) =>
  createHash("sha256").update(value, "utf8").digest("hex");

function requireValid(value, message) {
  if (!value) throw Error(message);
}

function resolveText(value, profile) {
  requireValid(
    typeof value === "string" && value.trim() === value && value,
    "Missing content",
  );
  const resolved = value.replace(/\{(\w+)\}/g, (_, key) => {
    requireValid(Object.hasOwn(profile, key), "Unknown substitution");
    return profile[key];
  });
  requireValid(
    !/[<>{}\u0000-\u001f]|\b(TODO|TBD|FIXME|lorem ipsum)\b|javascript:|\]\(/i.test(
      resolved,
    ),
    "Unsafe or incomplete text",
  );
  for (const link of resolved.matchAll(/https?:\/\/\S+/gi)) {
    requireValid(
      [profile.origin, "https://uoou.gov.cz", "https://coi.gov.cz"].includes(
        link[0],
      ),
      "Unreviewed link",
    );
  }
  return resolved;
}

export function publicProfile(inputs) {
  requireValid(
    typeof inputs?.TEA_PUBLIC_ORIGIN === "string",
    "Unapproved public profile",
  );
  const profile = readPublicIdentity(inputs);
  const fields = documentSubstitutions(profile);
  // The reader requires all six public fields and any business trio in full.
  requireValid(
    Object.keys(inputs).length === Object.keys(fields).length,
    "Unapproved public profile",
  );
  return profile;
}

const previewMarkers = [
  /example\.|\.invalid|localhost|preview|development (operator|rights holder)/i,
  /before launch, we will/i,
  /v tomto náhledu|před spuštěním uvedeme/iu,
  /у цій попередній версії|перед запуском ми вкажемо/iu,
];

function checkPublicText(kind, blocks, fields, text) {
  requireValid(
    !previewMarkers.some((pattern) => pattern.test(text)),
    "Fixture in release",
  );
  if (kind === "privacy") {
    requireValid(
      blocks.at(-1).includes("{privacyEmail}") && !blocks.at(-1).includes("\n\n"),
      "Missing deletion contact at privacy anchor",
    );
  }
  if (kind === "legal") {
    if (!fields.ico) {
      requireValid(
        !/samostatný podnikatel|незалежний підприємець/iu.test(text),
        "Business claim without a business profile",
      );
    }
    // Equal names or mailboxes must not mask a missing attribution or contact.
    const template = blocks.join("\n");
    for (const key of Object.keys(fields)) {
      requireValid(
        template.includes("{" + key + "}"),
        "Missing public identity",
      );
    }
  }
}

export function documentsFor(release, translations, profile) {
  const { version, effectiveAt, requiresAcceptance, preview } = release;
  requireValid(
    typeof version === "string" &&
      /^\d+\.\d+\.\d+$/.test(version) &&
      typeof effectiveAt === "string" &&
      /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(effectiveAt) &&
      new Date(effectiveAt).toISOString() ===
        effectiveAt.replace("Z", ".000Z") &&
      typeof requiresAcceptance === "boolean" &&
      typeof preview === "boolean",
    "Invalid release",
  );
  const output = [];
  for (const [locale, language] of Object.entries(languages)) {
    const translation = translations[locale];
    requireValid(
      translation && Object.keys(translation).length === kinds.length,
      "Incomplete translation",
    );
    for (const kind of kinds) {
      const blocks = translation[kind];
      requireValid(
        Array.isArray(blocks) && blocks.length > 1,
        "Missing notice",
      );
      const [title, ...paragraphs] = blocks.map((value) =>
        resolveText(value, profile),
      );
      const text = [title, ...paragraphs].join("\n\n");
      if (!preview) checkPublicText(kind, blocks, profile, text);
      requireValid(
        !output.some((entry) => entry.text === text),
        "Duplicate translation",
      );
      output.push({
        kind,
        version,
        locale,
        language,
        effectiveAt,
        preview,
        path: "/" + kind + "?lang=" + language + "&version=" + version,
        digest: digest(text),
        requiresAcceptance: kind === "terms" && requiresAcceptance,
        text,
      });
    }
  }
  return output;
}

export function preserve(previous, current) {
  for (const row of previous.documents) {
    const found = current.documents.find((item) => item.path === row.path);
    requireValid(
      JSON.stringify(row) === JSON.stringify(found),
      "Published document changed or removed",
    );
  }
}

function build() {
  const { current, releases } = source("releases.json");
  const active = releases.find((row) => row.version === current);
  requireValid(
    active &&
      new Set(releases.map((row) => row.version)).size === releases.length,
    "Unknown or duplicate release",
  );
  const documents = [];
  const publishing = process.argv.includes("--release");
  // The first two previews used fixture contacts and attribution.
  const legacy = {
    ...readPublicIdentity({}),
    operatorName: "Development operator",
    rightsHolder: "Development rights holder",
  };
  for (const release of releases) {
    const folder = release.version;
    requireValid(/^\d+\.\d+\.\d+$/.test(folder), "Invalid release path");
    const profile = release.preview && !release.operatorPreview
      ? {
          ...legacy,
          displayName: release.previewDisplayName ?? legacy.displayName,
        }
      : publicProfile(source(folder + (release.preview ? "/preview.json" : "/public.json")));
    const fields = documentSubstitutions(profile);
    if (publishing && release === active) {
      requireValid(
        !release.preview && Date.parse(release.effectiveAt) <= Date.now(),
        "No approved effective release",
      );
      const expected = readPublicIdentity(
        process.env,
        process.env.PUBLIC_ORIGIN ?? "",
      );
      requireValid(
        json(profile) === json(expected),
        "Release profile mismatch",
      );
    }
    const translations = Object.fromEntries(
      Object.keys(languages).map((key) => [
        key,
        source(folder + "/" + key + ".json"),
      ]),
    );
    const rows = documentsFor(release, translations, fields);
    documents.push(...rows);
  }
  const manifest = { current, preview: active.preview, documents };
  const metadata = {
    ...manifest,
    documents: documents.map(({ text, ...row }) => row),
  };
  const lock = "docs/legal/manifest.json";
  if (existsSync(file(lock))) preserve(source("manifest.json"), metadata);
  const base = process.argv.indexOf("--base");
  if (base !== -1) {
    const revision = process.argv[base + 1];
    requireValid(/^[0-9a-f]{7,40}$/.test(revision), "Supply a Git commit");
    preserve(
      JSON.parse(
        execFileSync("git", ["show", revision + ":" + lock], { cwd: root }),
      ),
      metadata,
    );
  }
  const outputs = [
    [lock, metadata],
    ["frontend/src/shared/models/notices/manifest.json", manifest],
    ["backend/tea/features/accounts/notices.json", metadata],
  ];
  for (const [path, content] of outputs) {
    if (process.argv.includes("--write") && !publishing)
      writeFileSync(file(path), json(content));
    else
      requireValid(
        readFileSync(file(path), "utf8") === json(content),
        "Stale legal snapshot " + path,
      );
  }
  console.log(
    "Verified " +
      documents.length +
      " immutable notices in both build contexts.",
  );
}

if (process.argv[1] === fileURLToPath(import.meta.url)) build();
