---
name: google-typescript-style
description: Use Google's TypeScript style guide as a reference when writing, refactoring, or reviewing TypeScript and TSX code.
---

# Google TypeScript style guide

Consult the [Google TypeScript style guide](https://google.github.io/styleguide/tsguide.html), especially the sections relevant to the task. This project-local skill is an independent adaptation, not an official Google skill. Google notes that its guidance reflects its internal environment and may not always apply externally.

## Workflow

1. Read the surrounding code, project instructions, TypeScript configuration, and applicable formatter and lint rules. Preserve established local conventions when they differ from the guide unless the user requests a change.
2. Choose descriptive names, consistent casing, and clear function and module boundaries. Name types and values for their meaning, avoiding redundant type information in names.
3. Use type inference when it is clear. Define useful explicit types for public interfaces and complex values. Use unions and narrowing to represent possible states and handle nullability.
4. Prefer `const` when a binding is not reassigned. Avoid unsafe type assertions, unexplained suppressions, and `any` when a safer practical type is available.
5. Use ES modules and make dependencies explicit. Keep exports focused on the intended interface. Follow existing project import and file naming conventions.
6. Explain non-obvious intent and constraints in comments. Keep comments accurate as code changes.
7. Run the relevant typecheck, lint, and tests for code changes. During review, identify concrete issues with file locations and explain their consequences.

Apply the guide with judgment. Existing framework conventions, repository instructions, and user requirements take precedence over Google-specific conventions. Do not reformat or restructure unrelated code merely to match the guide.
