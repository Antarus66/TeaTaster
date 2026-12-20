# Design

## Context

AromaCircle wraps a zoomable sunburst. Its click callback distinguishes categories from leaves and labels currently depend on the active language. See the [proposal](proposal.md) and [behavior contract](specs/tasting-wheel/spec.md).

## Goals / Non-Goals

**Goals**

Share a single interactive chart between the active page and historical details.

**Non-Goals**

No old renderer bundles, stored markup or chart redesign.

## Decisions

1. Adapt each stored data schema revision into the current tree model. Resolve the saved version by ID and pass the same tree into a read-only chart mode. The full tree supplies order, colors and both labels. Keep parent navigation and disable all mutations in review mode. Fail visibly on missing version data instead of substituting the current tree.

2. Pass selected IDs separately from the tree. Apply a visible stroke or equivalent marker in addition to base colors and expose selection through labels. Update selection without resetting zoom. In live mode derive IDs from the active group. In review use the union by default and filter to a recorded number on request. Reuse the same view for public results.

## Risks / Trade-offs

Chart-generated nodes may be recreated on language or size changes → reapply markers using stable leaf IDs and exercise both interactions in a browser. Future renderer changes → keep a historical fixture in regression tests.

## Migration Plan

Ship the shared renderer against version-one and edited fixtures. Roll back the renderer independently because catalog snapshots contain only data.
