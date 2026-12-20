# Align Ukrainian tasting language with the design

## Context

The locale files use en and ua. Language preference is stored as tea.language, document language already maps ua to uk, and tests currently require identical key sets. The existing labels use «пролив» and the generic count has only two forms.

Reference in *Tea Taster · Tasting workspace and history (1).html* — boards 13 and 18, with boards 12 and 1 as English counterparts. See [the proposal](proposal.md) for scope and sequencing.

## Goals / Non-Goals

- **Goal** — Provide a stable resource and formatting contract early, then verify every feature in Ukrainian when views become available.
- **Outside this change** — Changing language identifiers in stored preferences or wheel payloads, relabeling historical flavors, or translating tea names and notes.

## Decisions

### 1. Separate persisted keys from locale rules

Keep en and ua for saved preferences and choice lookup. Map ua to uk-UA for Intl formatting, en to en-GB, and use uk and en for document language. Select localized plural phrases with Intl.PluralRules and explicit named variants to avoid treating ua as a Ukrainian locale in internationalization APIs. Keep identical placeholder names and a common testable resource structure. Never construct inflected phrases by concatenating a translated noun with an English suffix.

Publish reusable labels and formatters at task 1.3. Own edits to both JSON files. Cover live and review headings, compact summary, shortcut names, disclosure verbs, empty guidance, no measurements, repeated picks, localized units and timestamps, filter labels, Clear, reset guidance and invalid bounds. Group wording by use to allow shorter phone copy. Feature changes import the agreed keys and own their view tests.

### 2. Use the new vocabulary throughout

Use «Настій 2», «Усі настої», «Поточний настій», «Відстежувати настої», «Редагувати настої», «Настої та вибір» and «Заварювання · настій 2». Match «Оберіть чай», «Оберіть чай перед збереженням.», «Новий чай», «Оцінка», «Нотатки», «Температура, °C», «Вода, мл», «Чай, г» and «Час, с». Use «Чернетка лишається на цьому пристрої.» on phones and add «До облікового запису нічого не потрапить, доки ви не натиснете «Зберегти».» on desktop. Use the same terminology for guest steps, assignment dialogs, corrections and sharing.

The example contains English accessible labels on a Ukrainian board. Use translated equivalents for stars, wheel controls and removal actions to preserve the app's bilingual contract. Assert inputs and IDs across a locale switch instead of remounting controllers.

## Risks / Trade-offs

- **Translation update breaks existing tests** — Own language.spec.js and the locale parity tests. Other owners update their own localized selectors using the published examples.
- **Longer copy changes geometry** — Check both reference sizes, long groups, compact phone labels and the smallest supported widths.

## Migration Plan

Deliver additive keys, formats and example strings independently first. Then update existing resources and migration tests. Verify view integration after the affected components land. Roll back wording without removing new keys while their consumers exist.
