from contextlib import nullcontext
from copy import deepcopy
import secrets
import sys
import unittest
from unittest.mock import Mock, patch

from fixtures import ROOT
from journal_fixture import journal_inputs

sys.path.insert(0, str(ROOT / "deployment"))
from cloud import (
    API_KEYS,
    BUDGETS,
    authorize,
    deployment,
    fingerprint,
    inspect_service,
    run,
    setup_action,
)
from config.managed import serving_inputs


class Launch(unittest.TestCase):
    def setUp(self):
        self.event = dict(
            owner="7629380",
            repository="451509933",
            actor="7629380",
            triggering="7629380",
            action="prepare",
            main="c" * 40,
            revision="c" * 40,
            run="152",
            ref="refs/heads/main",
            caller=".github/workflows/prepare.yml",
            event="workflow_dispatch",
            protected=True,
            trusted=True,
            attempt=1,
            maintenance=True,
        )
        self.controls = Mock()
        self.controls.lock_once.return_value = nullcontext()
        self.controls.register_verified_images.return_value = {"api": "versioned-api"}
        from test_launch import LaunchTests

        fixture = LaunchTests()
        fixture.setUp()
        self.identity = fixture.identity
        self.controls.submitted_record.return_value = fixture.record
        self.controls.protected_record.return_value = fixture.trusted
        self.controls.approved_after_checks.return_value = True
        self.runtime = self.identity | {
            "images": {k: self.identity["images"][k] for k in ("api", "web", "gateway")}
        }
        self.controls.stage_private.return_value = self.runtime | {
            "revision": self.event["revision"]
        }
        self.controls.inspect_private.return_value = self.runtime
        self.controls.setup_receipt.side_effect = self.receipt
        self.publish = self.event | dict(
            action="publish",
            revision=self.identity["revision"],
            caller=".github/workflows/deploy.yml",
            candidate=fingerprint(self.identity),
        )

    def receipt(self, job, identity):
        return dict(
            job=job,
            deployment=fingerprint(identity),
            revision=identity["revision"],
            image=identity["images"]["api"],
            status="succeeded",
        )

    def test_provision_and_migration_are_independently_observed(self):
        for change in (
            {"image": "sha256:" + "0" * 64},
            {"status": "failed"},
            {"job": "provision"},
            {"deployment": "1" * 64},
            {"revision": "f" * 40},
        ):

            def observed(job, identity):
                receipt = self.receipt(job, identity)
                return receipt | change if job == "migrate" else receipt

            self.controls.setup_receipt.side_effect = observed
            for event in (self.event, self.publish):
                with self.assertRaisesRegex(ValueError, "setup receipt"):
                    run(event, self.controls)
        self.controls.setup_receipt.side_effect = None
        self.controls.setup_receipt.return_value = None
        with self.assertRaisesRegex(ValueError, "setup receipt"):
            run(self.publish, self.controls)
        self.controls.store_private.assert_not_called()
        self.controls.admit_conditionally.assert_not_called()

    def test_denials_precede_role(self):
        authorize(self.event)
        authorize(self.publish)
        authorize(self.publish | {"action": "rollback"})
        for key, value in dict(
            event="push",
            attempt=2,
            protected=False,
            trusted=False,
            actor="123",
            triggering="124",
            owner="101",
            repository="190",
            maintenance=False,
            main="a" * 40,
            ref="refs/tags/foo",
            caller="untrusted",
        ).items():
            with self.subTest(key=key), self.assertRaises(ValueError):
                run(self.event | {key: value}, self.controls)
        self.controls.lock_once.assert_not_called()

    def test_checkpoint(self):
        config = dict(
            authenticated=True,
            approved=False,
            existing=None,
            wanted="tea",
            owner_verified=True,
        )
        for expected, override in [
            ("await-approval", {}),
            ("login", {"authenticated": False}),
            ("collision", {"existing": "someone else"}),
            ("reuse", {"existing": "tea"}),
            ("create", {"approved": True}),
            ("stop", {"owner_verified": False}),
        ]:
            self.assertEqual(setup_action(**(config | override)), expected)

    def test_preparation_does_not_admit(self):
        run(self.event, self.controls)
        self.controls.setup_and_migrate.assert_called_once_with(
            self.controls.register_verified_images.return_value["api"]
        )
        self.controls.admit_conditionally.assert_not_called()
        self.controls.reset_mock()
        self.controls.verified_backup.return_value = False
        with self.assertRaises(ValueError):
            run(self.event, self.controls)
        self.controls.setup_and_migrate.assert_not_called()
        self.controls.verified_backup.return_value = True
        self.controls.setup_and_migrate.side_effect = KeyboardInterrupt
        with self.assertRaises(KeyboardInterrupt):
            run(self.event, self.controls)
        self.assertEqual(self.controls.close_and_drain.call_count, 4)
        self.controls.store_private.assert_not_called()

    def test_performance_or_evidence_missing(self):
        self.controls.performance.return_value = []
        self.controls.observations.return_value = {}
        with self.assertRaises(ValueError):
            run(self.publish, self.controls)
        with patch("cloud.verify"):
            self.controls.approved_after_checks.return_value = False
            with self.assertRaises(ValueError):
                run(self.publish, self.controls)
        self.controls.admit_conditionally.assert_not_called()

    @patch("cloud.verify")
    def test_drift_and_failed_publication(self, verify):
        with self.assertRaises(ValueError):
            run(self.publish | {"candidate": "0" * 64}, self.controls)
        self.controls.admit_conditionally.assert_not_called()
        self.controls.smoke.return_value = False
        with self.assertRaises(ValueError):
            run(self.publish, self.controls)
        self.controls.close_and_drain.assert_called_once()
        self.controls.setup_and_migrate.assert_not_called()
        self.controls.record_public.assert_not_called()
        self.controls.smoke.return_value = True
        run(self.publish | {"action": "rollback"}, self.controls)
        self.controls.record_public.assert_called_once()

    @patch("cloud.verify")
    def test_launch_checklist_is_mandatory_even_after_performance_passes(self, verify):
        original = self.controls.protected_record.return_value
        for key in (
            "terms",
            "rights",
            "documents",
            "account",
            "retention",
            "staging-github",
            "staging-google",
            "staging-facebook",
            "reporting-duty",
            "restore-and-rollback",
        ):
            altered = deepcopy(original)
            del altered["checks"][key]
            self.controls.protected_record.return_value = altered
            for action in ("publish", "rollback"):
                with self.assertRaisesRegex(ValueError, "Incomplete launch"):
                    run(self.publish | {"action": action}, self.controls)
        self.controls.protected_record.return_value = (
            self.controls.submitted_record.return_value
        )
        with self.assertRaisesRegex(ValueError, "Incomplete launch"):
            run(self.publish, self.controls)
        self.controls.admit_conditionally.assert_not_called()

    def service_inputs(self):
        config = dict(
            service="tea",
            host="tea.example.test",
            staff="staff.example.test",
            endpoint="tea.test.cs.amazonlightsail.com",
            database="ep-demo-test.eu-central-1.aws.neon.tech",
            deployment="a" * 64,
            csp="enforce",
            region="eu-central-1",
            journal="fixture",
            credential_access_review="8" * 64,
            **dict.fromkeys(BUDGETS, "20"),
        )
        images = {k: ":tea." + k + ".17" for k in ["gateway", "web", "api"]}
        creds = dict(
            origin=secrets.token_hex(32),
            api={k: secrets.token_hex(32) for k in API_KEYS},
            journal=journal_inputs(),
        )
        return config, images, creds

    def test_render_and_reinspect(self):
        config, images, creds = self.service_inputs()
        unreviewed = {
            key: value
            for key, value in config.items()
            if key != "credential_access_review"
        }
        for review in (
            unreviewed,
            *(
                unreviewed | {"credential_access_review": value}
                for value in (True, "", "0" * 64, "f" * 63)
            ),
        ):
            with self.assertRaisesRegex(ValueError, "Missing credential access review"):
                deployment(review, images, creds)
        desired = deployment(config, images, creds)
        fixed = dict.fromkeys(
            ("AWS_ACCESS_KEY_ID", "AWS_SECRET_ACCESS_KEY", "AWS_SESSION_TOKEN"),
            "old-session",
        )
        for invalid in (
            fixed,
            creds["journal"] | fixed,
            *(creds["journal"] | {key: ""} for key in journal_inputs()),
            creds["journal"] | {"TEA_JOURNAL_CLIENT": "other"},
            creds["journal"]
            | {"TEA_JOURNAL_ROLE_ARN": "arn:aws:iam::123456789012:role/admin"},
            *(
                creds["journal"] | {key: value.replace("123456789012", "999999999999")}
                for key, value in journal_inputs().items()
                if "rolesanywhere" in value
            ),
        ):
            with self.assertRaises(ValueError):
                deployment(config, images, creds | {"journal": invalid})
        with self.assertRaises(ValueError):
            deployment(config | {"region": "eu-west-1"}, images, creds)
        for key, value in creds["journal"].items():
            self.assertEqual(desired["containers"]["api"]["environment"][key], value)
            for name in ("web", "gateway"):
                self.assertNotIn(value, str(desired["containers"][name]))
        edge = desired["publicEndpoint"]
        self.assertEqual(edge["containerName"], "gateway")
        self.assertEqual(edge["healthCheck"]["path"], "/healthz")
        api = desired["containers"]["api"]["environment"]
        self.assertEqual(serving_inputs(api), creds["api"])
        for key in ("GOOGLE_ID", "GOOGLE_SECRET", "FACEBOOK_ID", "FACEBOOK_SECRET"):
            self.assertNotIn("TEA_INPUT_" + key, api)
            stale = deepcopy(creds)
            stale["api"][key] = "disabled"
            with self.assertRaisesRegex(ValueError, "Invalid secret recipients"):
                deployment(config, images, stale)
        flagged = deepcopy(creds)
        flag_key = secrets.token_hex(32)
        flagged["api"]["LAUNCHDARKLY_SDK_KEY"] = flag_key
        recipients = deployment(config, images, flagged)["containers"]
        self.assertEqual(
            serving_inputs(recipients["api"]["environment"]), flagged["api"]
        )
        for recipient in ("web", "gateway"):
            self.assertNotIn(flag_key, str(recipients[recipient]))
        flagged["api"]["LAUNCHDARKLY_SDK_KEY"] = "invalid"
        with self.assertRaisesRegex(ValueError, "^LAUNCHDARKLY_SDK_KEY$"):
            deployment(config, images, flagged)
        for key in API_KEYS:
            missing = deepcopy(creds)
            del missing["api"][key]
            with self.assertRaisesRegex(ValueError, "^Invalid secret recipients$"):
                deployment(config, images, missing)
            with self.assertRaisesRegex(ValueError, "^TEA_SECRET_SOURCE$"):
                serving_inputs(
                    {k: v for k, v in api.items() if k != "TEA_INPUT_" + key}
                )
        invalid = deepcopy(creds)
        invalid["api"]["RUNTIME_PASSWORD"] = "too-short"
        with self.assertRaisesRegex(ValueError, "^RUNTIME_PASSWORD$"):
            deployment(config, images, invalid)
        with self.assertRaises(ValueError):
            serving_inputs(api | {"TEA_INPUT_MIGRATE_PASSWORD": "no"})
        with self.assertRaises(ValueError):
            serving_inputs(api | {"TEA_DATABASE": "compose"})
        for name in ("web", "gateway"):
            self.assertFalse(
                any(
                    value in str(desired["containers"][name])
                    for value in creds["api"].values()
                )
            )
        digests = {k: "sha256:" + secrets.token_hex(32) for k in images}
        client = Mock()
        current = deepcopy(desired) | {"state": "ACTIVE", "version": 17}
        client.get_container_services.return_value = {
            "containerServices": [
                dict(power="small", scale=1, state="RUNNING", currentDeployment=current)
            ]
        }
        client.get_container_images.return_value = {
            "containerImages": [
                dict(image=v, digest=digests[k]) for k, v in images.items()
            ]
        }
        self.assertEqual(inspect_service(client, desired, digests), 17)
        rotated = deepcopy(creds)
        rotated["api"]["RUNTIME_PASSWORD"] = secrets.token_hex(32)
        updated = deployment(config, images, rotated)
        with self.assertRaises(ValueError) as error:
            inspect_service(client, updated, digests)
        for inputs in (creds, rotated):
            self.assertNotIn(inputs["api"]["RUNTIME_PASSWORD"], str(error.exception))
        current["containers"] = deepcopy(updated["containers"])
        self.assertEqual(inspect_service(client, updated, digests), 17)
        current["containers"]["api"]["environment"]["TEA_JOB"] = "migrate"
        with self.assertRaises(ValueError):
            inspect_service(client, updated, digests)

    def test_managed_password_modes_and_recipient_isolation(self):
        config, images, creds = self.service_inputs()
        flag = "LAUNCHDARKLY_SDK_KEY"
        marker = "synthetic-SESSION-smtp-8c2f"
        username = "SYNTHETICSMTPUSER123"
        fixture = {"mode": "account-mail", "username": username}
        smtp_env = {
            "TEA_SMTP_HOST": "email-smtp.eu-central-1.amazonaws.com",
            "TEA_SMTP_PORT": "587",
            "TEA_SMTP_FROM": "accounts@notify.teawheel.com",
            "TEA_SMTP_USER": username,
            "TEA_INPUT_SMTP_PASSWORD": marker,
        }
        for mode, flags in (
            (None, {}),
            ("disabled", {"TEA_PASSWORD_AUTH": "0", "TEA_PASSWORD_AUTH_MAIL": "0"}),
            ("login-only", {"TEA_PASSWORD_AUTH": "1", "TEA_PASSWORD_AUTH_MAIL": "0"}),
            ("account-mail", {"TEA_PASSWORD_AUTH": "1", "TEA_PASSWORD_AUTH_MAIL": "1"}),
        ):
            with self.subTest(mode=mode):
                profile = dict(config)
                if mode:
                    profile["password_auth"] = (
                        fixture if mode == "account-mail" else {"mode": mode}
                    )
                mail = smtp_env if mode == "account-mail" else {}
                api_secrets = creds["api"] | {flag: "synthetic-Flag-key-8c2f"}
                if mail:
                    api_secrets["SMTP_PASSWORD"] = marker
                resolved = creds | {"api": api_secrets}
                recipients = deployment(profile, images, resolved)["containers"]
                keys = smtp_env.keys() | {"TEA_PASSWORD_AUTH", "TEA_PASSWORD_AUTH_MAIL"}
                for service, container in recipients.items():
                    observed = {
                        k: v for k, v in container["environment"].items() if k in keys
                    }
                    expected = flags | mail if service == "api" else {}
                    self.assertEqual(observed, expected)
                self.assertEqual(
                    serving_inputs(recipients["api"]["environment"]), api_secrets
                )

                wrong = dict(api_secrets)
                if mail:
                    del wrong["SMTP_PASSWORD"]
                else:
                    wrong["SMTP_PASSWORD"] = marker
                with self.assertRaisesRegex(ValueError, "^Invalid secret recipients$"):
                    deployment(profile, images, creds | {"api": wrong})
        for profile in ({"mode": "account-mail"}, fixture | {"host": "malicious.test"}):
            with self.assertRaises(ValueError) as error:
                deployment(config | {"password_auth": profile}, images, creds)
            self.assertNotIn("malicious.test", str(error.exception))

    def test_mail_credential_rotation_and_recipient_drift_are_redacted(self):
        config, images, creds = self.service_inputs()
        config["password_auth"] = {
            "mode": "account-mail",
            "username": "SYNTHETICSMTPUSER123",
        }
        previous = "synthetic-old-smtp-8c2f"
        expected = "synthetic-new-smtp-b523"
        key = "TEA_INPUT_SMTP_PASSWORD"
        creds["api"]["SMTP_PASSWORD"] = expected
        desired = deployment(config, images, creds)
        current = deepcopy(desired) | {"state": "ACTIVE", "version": 17}
        digests = {name: "sha256:" + secrets.token_hex(32) for name in images}
        client = Mock()
        client.get_container_services.return_value = {
            "containerServices": [
                dict(power="small", scale=1, state="RUNNING", currentDeployment=current)
            ]
        }
        client.get_container_images.return_value = {
            "containerImages": [
                dict(image=image, digest=digests[name])
                for name, image in images.items()
            ]
        }
        self.assertEqual(inspect_service(client, desired, digests), 17)
        for recipient in ("api", "web", "gateway"):
            with self.subTest(recipient=recipient):
                current["containers"] = deepcopy(desired["containers"])
                current["containers"][recipient]["environment"][key] = previous
                with self.assertRaisesRegex(ValueError, "^Container drift$") as error:
                    inspect_service(client, desired, digests)
                self.assertNotIn(previous, str(error.exception))
                self.assertNotIn(expected, str(error.exception))

    def test_gate_requires_exact_generation(self):
        import hashlib
        import json
        from cloud import edge_transition

        private = dict(
            host="tea.example.test", version=1, deployment="a" * 64, mode="test"
        )
        grant = dict(
            testerDigest=hashlib.sha256(b"b" * 64).hexdigest(),
            expires=901,
        )
        state = private | grant
        client = Mock()
        for candidate, authority in (("b" * 64, True), ("a" * 64, False)):
            with self.assertRaises(ValueError):
                edge_transition(
                    client,
                    "arn",
                    "v2",
                    state,
                    candidate,
                    "opening",
                    admission=authority,
                    epoch=1,
                )
        with self.assertRaises(ValueError):
            edge_transition(
                client, "arn", "v2", state, "a" * 64, "open", admission=True, epoch=1
            )
        for invalid in (
            private,
            private | dict(testerDigest=grant["testerDigest"]),
            private | dict(expires=901),
            state | dict(testerDigest="a" * 63),
            state | dict(testerDigest="A" * 64),
            state | dict(testerDigest=123),
            state | dict(expires=1),
            state | dict(expires=0),
            state | dict(expires=902),
            state | dict(expires=900.0),
            state | dict(expires="900"),
            state | dict(version=True),
            state | dict(extra=True),
        ):
            with self.subTest(state=invalid), self.assertRaises(ValueError):
                edge_transition(
                    client,
                    "arn",
                    "v2",
                    invalid,
                    "a" * 64,
                    "opening",
                    admission=True,
                    epoch=1,
                )
        client.put_key.assert_not_called()
        client.put_key.return_value = {"ETag": "v3"}
        self.assertEqual(
            edge_transition(
                client, "arn", "v2", state, "a" * 64, "opening", admission=True, epoch=1
            ),
            "v3",
        )
        self.assertEqual(client.put_key.call_args.kwargs["IfMatch"], "v2")
        self.assertEqual(
            json.loads(client.put_key.call_args.kwargs["Value"]),
            private | dict(mode="opening", expires=121),
        )

    def test_malformed_tester_grant_can_still_be_closed(self):
        import json
        from cloud import edge_transition

        state = dict(
            mode="test", host="tea.example.test", version=1, deployment="a" * 64
        )
        client = Mock()
        client.put_key.return_value = {"ETag": "v3"}
        edge_transition(
            client, "arn", "v2", state, state["deployment"], "closed", admission=False
        )
        self.assertEqual(
            json.loads(client.put_key.call_args.kwargs["Value"]),
            state | dict(mode="closed"),
        )

    def test_all_three_images_must_be_intact(self):
        import hashlib
        from pathlib import Path
        import tempfile
        from cloud import verify_archive

        rev = "c" * 40
        trusted = "sha256:" + "b" * 64
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            (root / "revision").write_text(rev)
            for service in ("web", "gateway", "api"):
                (root / (service + ".tar")).write_text(service)
                (root / (service + ".id")).write_text(
                    "sha256:" + hashlib.sha256(service.encode()).hexdigest()
                )
            entries = [
                hashlib.sha256(f.read_bytes()).hexdigest() + "  " + f.name
                for f in root.iterdir()
            ]
            (root / "SHA256SUMS").write_text("\n".join(entries))
            self.assertEqual(len(verify_archive(root, rev, trusted, trusted)), 3)
            for revision, digest in [(rev, "not-trusted"), ("d" * 40, trusted)]:
                with self.assertRaises(ValueError):
                    verify_archive(root, revision, digest, trusted)
            (root / "web.tar").write_bytes(b"corrupt")
            with self.assertRaises(ValueError):
                verify_archive(root, rev, trusted, trusted)
