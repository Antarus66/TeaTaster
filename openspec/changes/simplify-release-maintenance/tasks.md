## 1. Release loop

Independent. Own deployment/hosted.py, deployment/hosted_service.py and
testing/deployment/test_hosted*.py. Read design.md and the release delta here,
plus deployment/provider/edge_jobs.py for public denial. Return ordered call traces.

- [ ] 1.1 Test forward and rollback operations with zero, one and many pending polls. Split ownership checks from the two full boundary checks. Verify exact images and settings before recording success.
- [ ] 1.2 Prove lock loss, gate drift, failed denial, timeout, interruption and unknown write outcomes stop safely. Cover no-op restore, bounded propagation retries, recovery and reopening.

## 2. Shared visual foundation

Independent. Own frontend/src/design-system/ and associated stories. Read
frontend/ARCHITECTURE.md, design-system Components.md and tokens/README.md,
the selected story and design.md. Hand off verified compact SVG and token styles.

- [ ] 2.1 Reuse or extend the shared cup artwork, typography and button styles. Add typed examples for extensions. Regenerate tokens and update Foundations if tokens change. Record source paths, snapshot comparisons and sizes.

## 3. Maintenance response

After 2.1. Own deployment/edge/, testing/deployment/test_edge*.py and permanent
frontend/stories/Maintenance/ stories. Read design.md, the delta, viewer.js,
policy.py and the public probe in deployment/provider/edge_jobs.py.
Keep renderer and story fixtures together to verify identical output.

- [ ] 3.1 Implement self-contained localized 503 HTML and manual retry. Record assembled UTF-8 bytes and test the size limit, headers, navigation, fallback, repeated retry and successful reopening.
- [ ] 3.2 Test machine, HEAD, private, staff, API, invalid state and normal routing cases. Record the response matrix and confirm no request data enters HTML.
- [ ] 3.3 Render the shipped output in permanent Storybook initial and waiting states. Compare desktop and phone with B in all three languages. Record keyboard, focus, accessibility and offline asset checks.

## 4. Integration and cleanup

After groups 1 and 3. The Apply coordinator owns shared edits, task status,
lifecycle actions, integration, rollout notes and prototype cleanup. Read AGENTS.md,
frontend/verification/README.md and docs/local-pr-verification.md. Serialize
combined checks to avoid competing for the same builds and browser services.

- [ ] 4.1 Verify the combined release and viewer tests, gateway journeys, npm run storybook, npm run verify:design and npm run verify:frontend. Record results, TypeScript and architecture review, visual differences, rollback steps and the separate viewer publication and hash review procedure.
- [ ] 4.2 After comparison passes, remove the three temporary files listed in design.md. Recheck the catalog, permanent stories, frontend and deployment checks and strict OpenSpec validation. Record results and remaining gaps.

## Delivery after Apply

The coordinator archives the verified change, repeats local PR verification
on the final commit, updates the open PR and follows repository merge and sync
rules. Production activation remains separate.
