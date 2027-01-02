## 1. Rule

- [x] 1.1 Track each prefix's largest value while grouping its IDs by width (`src/LintRules.ts`)
- [x] 1.2 Skip the finding when that value needs more digits than the narrowest width the prefix uses

## 2. Tests

- [x] 2.1 `test/lint.test.ts`: `REQ-546` beside `REQ-1000` reports no `id-padding-drift`
- [x] 2.2 `test/lint.test.ts`: `REQ-7` beside `REQ-007` still reports one

## 3. Spec

- [x] 3.1 Add the crossing requirement and its scenarios to `openspec/changes/id-width-crossing/specs/authoring-lint/spec.md`
