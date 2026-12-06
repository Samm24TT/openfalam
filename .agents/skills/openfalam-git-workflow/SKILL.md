---
name: openfalam-git-workflow
description: Prepare, verify, or close an OpenFalam pull request through protected main. Use for repository-specific branch, CI, merge, and deployment operations the owner requests.
---

# OpenFalam protected Git workflow

1. Check the working tree, branch, and intended diff before staging. Follow the [contribution workflow and protected-main rules](../../../CONTRIBUTING.md#protected-main-branch).
2. For an authorized PR, target `main` with a focused diff and verification summary. Confirm the current head's GitHub Actions `Verify` check before reporting readiness.
3. With explicit merge approval, recheck the exact head and changed files, mergeability, and required check. Use the normal squash merge. Synchronize local `main` and delete the completed feature branch when requested.
4. For deployment verification, follow the [deployment guide](../../../DEPLOYMENT.md) and [CI contract](../../../.github/workflows/ci.yml). Check the main run for the merged commit and smoke-test the deployed paths. Report merge, CI, deployment, and live checks with links and commit IDs.
