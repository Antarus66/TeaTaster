# Proposal

## Why

A click on a family or subgroup can open extra controls in Selections even when all aromas are already visible. That displaces the picks and makes navigation look like recording an aroma.

## What Changes

- Adopt [A · Label only](design.md#approved-reference), revision 1, `pages-prototypes-aroma-selection--a`. Hover highlights only the category or subcategory under the pointer. Leaving clears the highlight.
- Remove the Aroma family selector, All families option and redundant lists from Selections on every wheel. Picking an aroma never adds a family selector or opens a redundant list.
- Make category labels passive wherever they reveal no separate aroma choices. On detailed Shino, Cloudy Mountains and Citrus, pick individual aromas directly. A category click, tap or key press has no effect.
- Retain navigation where it reveals actual choices, including the Glazed Cup center, Mountain fan list and compact lists for wheels without aroma labels on the rim. Only individual choices can be recorded.
- Preserve existing taste, texture and character choices, infusion assignments, intensity, removal and read-only review. Apply the same rule to the guest preview, live tasting and private and shared results.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `tasting-wheel` defines which labels can navigate, how passive labels respond to hover and how aromas remain accessible.
- `aroma-tasting-layout` removes the family selector and redundant lists while keeping compact choices and selections reachable.

## Impact

The tasting feature owns live selection. Extend the shared design system's `AromaCircle`, `ShinoShelf` and `FamilyBrowser` behavior first. Integrate with the live workspace, shell preview and shared result view. Keep the existing tree, selection callbacks, theme, wheel colors and profile inputs. No API, persistence, release flag, token or dependency changes are needed. Require permanent Storybook examples, keyboard and touch checks, design and frontend verification and affected gateway journeys.
