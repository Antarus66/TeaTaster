# Tea Wheel processing and international transfers

The operator approved Frankfurt primary storage and necessary, safeguarded
transfers on 28 December 2026. This review covers the free service and
[privacy preview](../legal/1.0.4/en.json). It does not authorize deployment.
Reassess new recipients, payment processing, marketing or changed access
before introducing them.

## Recipient review

| Route and purpose | Evidence and limits | Controls for the release |
| --- | --- | --- |
| Browser to AWS CloudFront and Lightsail | Delivery requires IP, browser and request data. The edge can process paths, login and private traffic globally. Frankfurt is the planned application region. | Require HTTPS, restrict origin access, keep private responses out of caches and prevent logging credentials, notes, raw paths and share tokens. Check actual edge, diagnostic and support destinations. |
| AWS S3 and operational alerts | Console inventory confirmed the backup, removal journal and evidence buckets in Frankfurt. Backups can include account and tasting data. The journal needs opaque references. | Verify encryption, restricted roles, expiry and restore handling. Use synthetic or redacted evidence and alerts. Keep customer correspondence out of operational email. |
| Neon PostgreSQL | The TeaWheel project showed AWS Frankfurt. The [Neon schedule](https://neon.com/platform-terms) also names Grafana Labs in the US for infrastructure. The [subprocessor list](https://www.databricks.com/legal/databricks-subprocessors) distinguishes the AWS entity from customer-selected storage. | Require TLS and separate database roles. Check support access, telemetry fields and retention. Do not assume telemetry includes database rows or claim it contains no personal data without evidence. |
| Český hosting, THINline s.r.o. | Two domain mailboxes were listed. [Section 8b](https://www.cesky-hosting.cz/obchodni-podminky/) covers processing. Sender, subject, body and attachments can contain identifiers and sensitive material. | Follow the [mail procedure](retention.md#correspondence). Check contracted locations, onward processing and device sync before enabling additional clients. No personal forwarding. |
| GitHub at launch. Google and Facebook deferred. | Sign-in exchanges authentication and profile data with the selected enabled provider. Confirm the [release flags](../feature-flags.md#sign-in-providers) and repeat this review before adding either deferred provider. Review the [field inventory](../../backend/tea/features/accounts/README.md#production-provider-inventory) separately from each provider's own processing. | Check granted scopes, prior grants, callback hosts and actual returned fields. Discard incidental sign-in email, avoid credential logging and verify provider deletion routes. |

## Transfer decision

The [AWS DPA](https://docs.aws.amazon.com/whitepapers/latest/navigating-gdpr-compliance/aws-data-processing-addendum-dpa.html)
is incorporated in AWS service terms. Check the [AWS processors](https://aws.amazon.com/compliance/sub-processors/)
for each enabled service. The [Databricks agreement](https://www.databricks.com/legal/mcsa)
incorporates its [DPA](https://www.databricks.com/legal/data-protection-addendum),
including sections 8.1 and 8.2. These public terms describe mechanisms.
A region label or a vendor's headquarters alone cannot establish which
mechanism covers a particular disclosure.

Before enabling a flow for real users, record privately the account terms,
exporter, importer, role, purpose, fields, access countries, onward transfers
and deletion limits. For each transfer outside the EEA verify the scope and
currency of any adequacy decision, including certification where relevant.
Otherwise identify an applicable transfer mechanism. When relying on standard
contractual clauses, confirm coverage and module, assess destination law,
practice and access to intelligible data, and document supplementary measures.
Encryption at rest alone cannot prevent access by a provider that holds keys.
Minimize data, restrict access, test redaction and disable uncovered flows.
Keep a review date and a way to supply the applicable safeguards on request
via privacy@teawheel.com. Recheck changes to terms and subprocessors.

See the [EDPB transfer guide](https://www.edpb.europa.eu/sme/be-compliant/international-data-transfers_en)
and [GDPR Articles 5, 13, 28 and 44–49](https://eur-lex.europa.eu/eli/reg/2016/679/oj).
This is a provider and design review. Recipient-specific assessments remain
part of restricted release verification before any public opening.
