import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { documentSubstitutions } from "../../frontend/src/shared/constants/publicProfile.ts";
import { documentsFor, publicProfile } from "./build.mjs";

const read = (file) => JSON.parse(readFileSync(new URL(file, import.meta.url), "utf8"));

export function operatorDrafts(operator, previewVersion) {
  const plan = read("../../deployment/domain-plan.json");
  const { current, releases } = read("./releases.json");
  const version = previewVersion ?? current;
  const release = releases.find((row) => row.version === version);
  if (plan.preview !== true || release?.preview !== true ||
      operator.businessDisclosure !== "applicable" ||
      operator.origin !== "https://" + plan.host ||
      operator.privacyEmail !== plan.privacyEmail ||
      operator.supportEmail !== plan.supportEmail) {
    throw Error("Expected a business profile and preview documents");
  }
  const identity = publicProfile({
    TEA_PUBLIC_DISPLAY_NAME: plan.displayName,
    TEA_PUBLIC_ORIGIN: "https://" + plan.host,
    TEA_PUBLIC_SUPPORT_EMAIL: plan.supportEmail,
    TEA_PUBLIC_PRIVACY_EMAIL: plan.privacyEmail,
    TEA_PUBLIC_OPERATOR_NAME: operator.operator,
    TEA_PUBLIC_RIGHTS_HOLDER: operator.rightsHolder,
    TEA_PUBLIC_BUSINESS_ICO: operator.ico,
    TEA_PUBLIC_BUSINESS_REGISTRY: operator.registry,
    TEA_PUBLIC_BUSINESS_ADDRESS: operator.address,
  });
  const translations = {};
  for (const locale of ["en", "ua", "cs"]) {
    const source = read("./" + version + "/" + locale + ".json");
    if (!source.legal.includes(plan.registrationParagraph[locale])) {
      throw Error("Registration wording differs from the reviewed profile");
    }
    translations[locale] = source;
  }
  // Draft text has no published path, acceptance version or effective date.
  return documentsFor(release, translations, documentSubstitutions(identity))
    .map(({ kind, language, text }) => ({ kind, language, text }));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const operator = read("../../deployment/operator.json");
  const drafts = operatorDrafts(operator);
  for (const { kind, language, text } of drafts) {
    console.log("## DRAFT · " + language + " · " + kind + "\n\n" + text + "\n");
  }
}
