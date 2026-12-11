---
name: vue-tsc-max-call-debug
description: "Diagnose and resolve vue-tsc or TypeScript 'RangeError: Maximum call stack size exceeded' failures in Vue/TS projects. Use when full project type-checking crashes without a source location, when editor diagnostics are clean but CLI type-check fails, when incremental builds hide a cold-start failure, or when deep generic inference, barrel imports, router coupling, and heavy UI library types may be expanding the program graph."
---

# Vue TSC Max Call Debug

Identify the first real trigger file behind `vue-tsc` / TypeScript stack overflows, then shrink the type graph before simplifying local hot spots.

## Quick Start

1. Reproduce on a cold graph.
2. Verify whether high stack or incremental mode only hides the issue.
3. Bisect root files instead of trusting the thrown stack trace.
4. Find the first source file whose semantic diagnostics trigger the overflow.
5. Cut graph amplifiers first.
6. Simplify the heavy type site only after the graph is smaller.

## Reproduction Rules

- Reproduce with normal stack first.
- Treat `node --stack-size=8192 ... vue-tsc` as a temporary probe, not a fix.
- Disable incremental mode or delete `.tsbuildinfo` before concluding the issue is gone.
- If `type-check2` passes but normal `type-check` fails, assume a deep type expansion still exists.

## Workflow

### 1. Confirm the failure mode

- Compare normal `vue-tsc` with a high-stack variant.
- Compare cold start with incremental cache enabled.
- If only cold start fails, focus on full graph expansion, not the last edited file.

### 2. Bisect the program graph

- Use a programmatic `vue-tsc` / Volar + TypeScript harness or temporary `tsconfig` subsets.
- Split root files by top-level area such as `components`, `views`, `utils`, `hooks`, `api`.
- Keep shrinking until a small entry set reproduces the overflow.

### 3. Find the first crashing source file

- Build the full program.
- Iterate `program.getSemanticDiagnostics(sourceFile)` file by file.
- Record the first source file that throws `RangeError`.
- Treat that file as the first visible trigger, not automatically the only root cause.

### 4. Cut graph amplifiers

Prioritize these before rewriting business logic:

- Remove `api -> router -> views` style runtime coupling.
- Replace broad barrel imports with direct module imports.
- Avoid importing controller implementation files when only types are needed.
- Avoid importing aggregate API namespaces when only one endpoint is needed.

### 5. Simplify the hot type site

If the crash still lands on a local component or utility:

- Replace deep UI-library generic props with lighter local object types.
- Remove unnecessary `reactive(...)` wrappers around static config objects.
- Avoid wrapper types that extend large third-party generic types unless needed.
- Prefer explicit narrow local interfaces over inferred mega-types.

## Common Graph Amplifiers

- `webApi` or shared HTTP layer importing `router`
- Root barrel files such as `@/api`, `@/api/types`, `@/api/controllers`
- UI config wrappers around heavy libraries like `vxe-table`
- Shared utility types that extend large third-party generic surfaces
- Components that combine heavy library props, events, and generic column definitions

## Case Pattern From This Fix

- Cold-start `vue-tsc` crashed, while high-stack or incremental runs could pass.
- Initial suspect entry files were only carriers.
- The graph expanded through API entrypoints into router and then into many views.
- The first real trigger file was a VXE-based table component.
- Fixing the issue required both:
  - cutting the graph expansion path
  - simplifying the local heavy VXE type usage

Read [references/methodology.md](references/methodology.md) when you need the detailed playbook and the concrete repository case summary.

## Fix Priorities

Use this order:

1. Reproduce on cold start.
2. Identify the first crashing source file.
3. Remove graph amplifiers.
4. Simplify heavy local types.
5. Re-run normal `vue-tsc`.
6. Only keep high-stack scripts as fallback, not as the final explanation.

## Validation

- Run normal `vue-tsc` after each structural fix.
- Confirm the result changed from stack overflow to normal diagnostics or success.
- If the overflow disappears and real TS errors appear, the structural root cause has been reduced correctly.
