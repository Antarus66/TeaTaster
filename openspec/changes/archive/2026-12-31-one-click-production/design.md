## Design

The existing Deploy production workflow keeps its workflow identity and defaults to `release`. It waits for the exact protected main CI run and calls the existing reusable workflow for prepare, observe and publish. The production concurrency group covers the entire top-level run. Existing manual callers and recovery share this group. A run selects the GitHub dispatch SHA once.

The controller independently checks the owner dispatch title, path, branch, revision and ordered GitHub jobs. Publish binds to the protected candidate written by prepare in the same run. The publish job start provides a fixed evidence cutoff after the observation job. Separate durable decision keys prevent stage replay. Observation reads protected evidence and does not change traffic or consume the publish decision. Admission checks every existing requirement again and retains the closed, opening and open transitions.

The prepare role accepts the Deploy production caller under the same environment, repository, owner, main and reusable workflow restrictions. A live rollout requires independently reviewed workflow pins and matching numbered controller and relay versions. Keep the existing binding for manual preparation and use the existing release switch.

## Failure behavior

The workflow waits within bounded CI and evidence windows. A missing first-install recovery proof still blocks admission. A failed or expired run cannot be rerun under the same authorization. Manual recovery and manual publish or rollback remain available. Existing private candidates retain their original format and remain eligible for manual admission.
