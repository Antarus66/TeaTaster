# Administrative withdrawal

Use the management command only from a dedicated operator job with
independently verified staff admission and MFA. Do not mount approvals
in the web or API process. No browser cookie, username, bearer link or
general-purpose operator flag grants access.

The trusted verifier must bind the authenticated operator to a dedicated
non-root Unix UID and private primary group and to the corresponding
numeric Django user ID. Never reuse the application service UID. The
verifier must authorize a specific active tasting and grant revision
after review, then install a short-lived approval out of band.

1. Use a root-owned directory at `/run/tea-share-approvals` that other
   users cannot write. Give the operator traversal access only.
2. The verifier installs a regular file named `<uid>.json`, owned by
   root and the operator's private group with mode `0440`. Use a read-only
   mount in the job. The object contains integer `operator_id`,
   `tasting_id` and `verified_at` (UTC Unix seconds), `staff_mfa` set to
   true and the canonical `revision` UUID from the approved grant.
   The job accepts approvals less than five minutes old.
3. Use the approved internal references and explicitly confirm.

   ```sh
   python manage.py withdraw_share --tasting "$TASTING_ID" --revision "$REVISION" --confirm
   ```

4. The verifier removes the approval when the job ends. Retain only the
   outcome, timestamp and opaque operation reference. An unconfirmed
   operation may reflect a journal delivery failure after commit.
   Keep recovery closed, check delivery and recheck the original grant.
   Do not substitute a newer revision or reissue the link.

The command rechecks active staff superuser status under lock, then
locks the active tasting and verifies the reviewed revision. Successful
withdrawal records one recovery event and rotates the revision, making
the approval unusable on a replacement grant. The owner remains the
only person who can issue links or change note consent.

An unconfigured verifier or missing approval leaves this command
unavailable. The local fixture does not establish production admission.
