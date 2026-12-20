# Design

## Context

The Start link currently navigates directly to a page whose React state contains cyclic parent references. The account API and immutable wheel reads precede this step. See the [proposal](proposal.md) and [behavior contract](specs/tasting-drafts/spec.md).

## Goals / Non-Goals

**Goals**

Support an uninterrupted tasting without writing server-side tasting data.

**Non-Goals**

Cross-device recovery and cold offline startup are deferred.

## Decisions

1. Use a versioned localStorage envelope containing draft ID, owner or guest, UTC start instant, pinned wheel ID and plain ordered tree, selected IDs and revision. Rehydrate runtime parents from the tree. Capture click time before fetching the current wheel. For direct navigation use the same initialization path once. Retain the old draft until the replacement is stored successfully.

2. Resolve identity before rendering saved data. On ordinary return resume the matching draft automatically. Explicit Start prompts only when an active draft exists. Claim guest state on successful sign-in before opening metadata. Keep signed-out drafts dormant. If both slots contain work, bind both to that user pending an explicit keep-one choice. Use a single local write for transfer and monitor changes across tabs.

3. Use a browser lock around read/check/write with draft ID and revision checks to prevent stale tab overwrites. Persist after every mutation. Continue in an already loaded screen using the cached tree and last verified identity during network loss. Gate server operations on reauthentication if identity expires.

## Risks / Trade-offs

Storage is local to the browser and readable through browser tools → scope visibility in the app, store no credentials and document this limit. Quota errors or corrupt data → avoid silent resets, retain valid work and display recovery actions.

## Migration Plan

Start with a schema version and fixture tests for upgrades. Treat absence as a fresh browser. Preserve newer unknown formats on downgrade and block destructive writes.
