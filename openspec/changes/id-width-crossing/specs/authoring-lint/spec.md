## ADDED Requirements

### Requirement: Padding drift is reported only within one padding era

`id-padding-drift` SHALL report a prefix written with more than one digit width only while the narrowest width the prefix uses can hold every value it carries.
A prefix whose largest value needs more digits than its narrowest width SHALL NOT be reported: the widths are its two padding eras, and no padding reconciles them.

#### Scenario: a prefix that crossed a power of ten is not reported

- **WHEN** items `REQ-546` and `REQ-1000` exist in one scope
- **THEN** no `id-padding-drift` warning SHALL be reported

#### Scenario: two widths within one decade are still reported

- **WHEN** items `REQ-7` and `REQ-007` exist in one scope
- **THEN** a warning SHALL name both and state the padding inconsistency
