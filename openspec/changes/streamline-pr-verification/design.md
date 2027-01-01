# Design

## Context

The existing workflow runs six jobs for pull requests and protected main pushes. The release controller checks exact workflow identities, job names, and artifacts. Branch protection also requires named statuses. Local worktrees share Docker and host resources.

## Goals / Non-Goals

**Goals:** Shorten pull request checks and require detailed local verification before creation. Keep protected release evidence independently verifiable.

**Non-Goals:** Change production release authorization or bypass branch protection.

## Decisions

Create a separate pull request workflow with the existing required status names. It starts the gateway and runs a bounded critical browser journey. Keep the existing workflow for protected main pushes and release artifact creation. This avoids changing the release job inventory. Remove pull request triggers from the expensive workflow only after the new status is required and tested.

Create a documented local procedure that maps each existing job to commands and identifies applicable checks. Use isolated Compose project names, ports, temporary paths, and cleanup per worktree. Record the commit and results. A failure or unavailable dependency blocks pull request creation. Rerun affected checks after changes. Preserve existing specialized feature instructions.

Require the ASD-STE100 skill in the root agent rules from Propose onward. Apply its structural rules to artifacts and agent instructions. Do not claim dictionary conformance.

## Risks / Trade-offs

Local evidence depends on agent compliance. GitHub independently checks the critical journey. Local resource contention can still slow parallel work. Use isolated projects and document capacity limits. The full protected main run remains a release gate and can still fail after merge.

## Migration Plan

First create and verify the fast check. Verify both required status names and their GitHub Actions app identity before removing the old pull request triggers. Preserve main push triggers and release consumers. Update the independently approved production workflow pin before using the changed workflow for a protected release. Check the actual required contexts and pin during migration. Roll back by restoring old pull request triggers and required statuses.
