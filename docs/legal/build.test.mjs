import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { test } from "node:test";
import assert from "node:assert/strict";
import { documentsFor, preserve } from "./build.mjs";

const read = (file) => JSON.parse(readFileSync(new URL(file, import.meta.url)));
const metadata = read("./manifest.json");
const frontend = read("../../frontend/src/shared/models/notices/manifest.json");
const backend = read("../../backend/tea/features/accounts/notices.json");
const release = read("./releases.json").releases[0];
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
