# Spec Delta

## ADDED Requirements

### Requirement: Ukrainian infusion terminology
The Ukrainian interface SHALL use «настій» and its grammatical forms consistently in live tasting, review, editing, sharing, onboarding, errors and accessible names. Catalog labels and user-authored text SHALL retain their saved values.

#### Scenario: Ukrainian workspace
- **WHEN** a user switches a tracked draft to Ukrainian
- **THEN** the panel uses «Настої та вибір», «Відстежувати настої», «Поточний настій» and «Редагувати настої»
- **AND** the current group identifies «Настій 2» and «поточний» for number 2, with brewing headed «Заварювання · настій 2»
- **AND** the phone summary without a tea reads «Деталі · Оберіть чай» and the footer includes «Зберегти дегустацію» and «Чернетка лишається на цьому пристрої.»

#### Scenario: Count forms
- **WHEN** a group has 1, 2, 5, 11, 21 or 22 choices
- **THEN** it displays respectively «1 вибір», «2 вибори», «5 виборів», «11 виборів», «21 вибір» or «22 вибори»
- **AND** an empty current group uses a localized no-picks phrase and guidance

#### Scenario: Accessible review and editing
- **WHEN** the user inspects review filters, picker actions, chip removal, phone expansion and measurement errors in Ukrainian
- **THEN** names and messages describe the relevant action, number or value in Ukrainian, including «Усі настої» for the combined review
- **AND** local dates use Ukrainian formatting with seconds on review and no clock on history cards

#### Scenario: Retain context
- **WHEN** a user switches languages during an edit or filtered review
- **THEN** selected IDs, stored names, input values, active group, zoom, applied filters, tentative filter edits and current page remain intact where applicable
- **AND** English can be restored without a reload or unintended submission
