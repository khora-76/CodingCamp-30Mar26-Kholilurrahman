# Implementation Plan: Expense & Budget Visualizer

## Overview

Build a client-side web app using plain HTML, CSS, and vanilla JavaScript. All JS logic lives in a single `js/app.js` file organized with the module pattern (plain objects/functions). Styles live in `css/style.css`. The implementation follows the unidirectional data flow: User Action → State Mutation → Persist to Storage → Re-render UI. Chart.js is loaded from CDN.

## File Structure

```
index.html        ← COMPLETE
css/
  style.css       ← to be implemented
js/
  app.js          ← to be implemented (all modules: Storage, AppState, UI, Chart, bootstrap)
tests/
  unit/           ← to be created
  property/       ← to be created
```

## Tasks

- [x] 1. Set up project structure and core data models
  - `index.html` is complete — full HTML structure already in place
  - Create `css/style.css` (move/replace the empty root `style.css`)
  - Create `js/app.js` as the single JS entry point wired to `DOMContentLoaded`
  - Update `index.html` script/link references from `style.css` → `css/style.css` and `app.js` → `js/app.js`
  - Define JSDoc typedefs for `Transaction`, `AppState`, `SortOrder`, and `Theme` at the top of `js/app.js`
  - Define `DEFAULT_CATEGORIES` constant (`['Food', 'Transport', 'Fun']`)
  - _Requirements: 1.1, 1.2, 9.1, 9.2, 9.3, 10.2, 10.3_

- [ ] 2. Implement Storage module in `js/app.js`
  - [x] 2.1 Implement `Storage.loadState()` and `Storage.saveState(state)` as a plain object in `js/app.js`
    - `loadState` reads `expense_visualizer_state` from `localStorage`, parses JSON, returns default empty state on error
    - `saveState` serializes `AppState` to JSON and writes to `localStorage`
    - Wrap both in try/catch; set a warning flag and return defaults on any error
    - _Requirements: 5.1, 5.2, 5.3, 5.4_

  - [ ]* 2.2 Write property test for state round-trip (Property 9)
    - **Property 9: App State Round-Trip Through Storage**
    - **Validates: Requirements 5.3**

  - [ ]* 2.3 Write unit tests for Storage module
    - Test malformed JSON initializes empty state with warning (Req 5.4)
    - Test missing key returns default state
    - _Requirements: 5.3, 5.4_

- [ ] 3. Implement AppState module in `js/app.js`
  - [x] 3.1 Implement `AppState.addTransaction(name, amount, category)`
    - Generates a unique ID (`Date.now() + Math.random()` string)
    - Appends to `AppState.transactions`, calls `Storage.saveState`
    - _Requirements: 1.3, 5.1_

  - [x] 3.2 Implement `AppState.deleteTransaction(id)`
    - Filters transaction by ID from `AppState.transactions`, calls `Storage.saveState`
    - _Requirements: 2.3, 5.2_

  - [x] 3.3 Implement `AppState.addCategory(name)`
    - Appends to `AppState.categories`, calls `Storage.saveState`
    - _Requirements: 6.2, 6.3_

  - [ ]* 3.4 Write property test for valid transaction add round-trip (Property 1)
    - **Property 1: Valid Transaction Add Round-Trip**
    - **Validates: Requirements 1.3, 5.1**

  - [ ]* 3.5 Write property test for delete removes from state and storage (Property 6)
    - **Property 6: Delete Removes From State and Storage**
    - **Validates: Requirements 2.3, 5.2**

  - [ ]* 3.6 Write property test for category add round-trip (Property 10)
    - **Property 10: Category Add Round-Trip**
    - **Validates: Requirements 6.2, 6.3, 6.4**

- [ ] 4. Implement form validation and submission in `js/app.js`
  - [x] 4.1 Implement transaction form validation and submit handler
    - Validate name is non-empty, amount is numeric and > 0, category is selected
    - Display inline error messages per field on failure; do not mutate state
    - On success: call `AppState.addTransaction`, reset all form fields
    - _Requirements: 1.3, 1.4, 1.5, 1.6_

  - [x] 4.2 Implement custom category form validation and submit handler
    - Validate name is non-empty/non-whitespace and not a duplicate (case-insensitive)
    - Display inline error on failure; do not mutate state
    - On success: call `AppState.addCategory`, append new `<option>` to category selector
    - _Requirements: 6.1, 6.2, 6.5_

  - [ ]* 4.3 Write property test for empty field submission rejected (Property 2)
    - **Property 2: Empty Field Submission Is Rejected**
    - **Validates: Requirements 1.4**

  - [ ]* 4.4 Write property test for invalid amount rejected (Property 3)
    - **Property 3: Invalid Amount Is Rejected**
    - **Validates: Requirements 1.5**

  - [ ]* 4.5 Write property test for form resets after successful add (Property 4)
    - **Property 4: Form Resets After Successful Add**
    - **Validates: Requirements 1.6**

  - [ ]* 4.6 Write property test for invalid category rejected (Property 11)
    - **Property 11: Invalid Category Is Rejected**
    - **Validates: Requirements 6.5**

- [x] 5. Checkpoint — Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 6. Implement sort and transaction list rendering in `js/app.js`
  - [x] 6.1 Implement `AppState.sortTransactions(transactions, order)`
    - Supports `'amount-asc'`, `'amount-desc'`, `'category-asc'`
    - Returns a new sorted array without mutating the original
    - _Requirements: 7.2, 7.3_

  - [x] 6.2 Implement `UI.renderTransactionList(transactions, sortOrder)`
    - Renders each transaction row with name, formatted currency amount, category, and delete button
    - Applies current sort order before rendering
    - Shows empty-state message when `transactions.length === 0`
    - _Requirements: 2.1, 2.2, 2.4, 7.1, 7.2_

  - [x] 6.3 Wire sort control change events to re-render the transaction list
    - Update `AppState.sortOrder` on change, call `Storage.saveState`, re-render list
    - _Requirements: 7.1, 7.2_

  - [ ]* 6.4 Write property test for sort order correctness (Property 12)
    - **Property 12: Sort Order Correctness**
    - **Validates: Requirements 7.2, 7.3**

  - [ ]* 6.5 Write property test for transaction list renders all required fields (Property 5)
    - **Property 5: Transaction List Renders All Required Fields**
    - **Validates: Requirements 2.1**

- [ ] 7. Implement balance summary in `js/app.js`
  - [x] 7.1 Implement `UI.computeBalance(transactions)` and `UI.renderBalance(transactions)`
    - Sums all transaction amounts; updates the `#balance-display` DOM element
    - Displays zero when transaction list is empty
    - _Requirements: 3.1, 3.2, 3.3, 3.4_

  - [ ]* 7.2 Write property test for balance invariant (Property 7)
    - **Property 7: Balance Invariant**
    - **Validates: Requirements 3.2, 3.3, 3.4**

  - [ ]* 7.3 Write unit tests for balance
    - Test empty list shows zero balance
    - _Requirements: 3.4_

- [ ] 8. Implement Chart.js pie chart in `js/app.js`
  - [x] 8.1 Implement `ChartModule.initChart(canvasId)` and `ChartModule.updateChart(chart, transactions)`
    - Groups transactions by category, sums amounts per category
    - Passes labels and data arrays to Chart.js
    - Shows placeholder/empty state when no transactions exist
    - Handles CDN load failure with fallback text ("Chart unavailable") on the canvas
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5_

  - [ ]* 8.2 Write property test for chart data reflects current transactions (Property 8)
    - **Property 8: Chart Data Reflects Current Transactions**
    - **Validates: Requirements 4.1, 4.2, 4.3, 4.4**

- [ ] 9. Implement theme toggle in `js/app.js` and `css/style.css`
  - [x] 9.1 Implement `UI.applyTheme(theme)` in `js/app.js`
    - Adds/removes `dark` class on `<body>` based on theme value
    - _Requirements: 8.1, 8.2_

  - [x] 9.2 Define CSS variables for light and dark color schemes in `css/style.css`
    - Use `:root` for light theme defaults and `body.dark` overrides for dark theme
    - _Requirements: 8.2_

  - [x] 9.3 Wire theme toggle button to `UI.applyTheme`, persist selection via `Storage.saveState`
    - _Requirements: 8.2, 8.3_

  - [ ]* 9.4 Write property test for theme toggle applies correct class (Property 13)
    - **Property 13: Theme Toggle Applies Correct Class**
    - **Validates: Requirements 8.2**

  - [ ]* 9.5 Write property test for theme persistence round-trip (Property 14)
    - **Property 14: Theme Persistence Round-Trip**
    - **Validates: Requirements 8.3, 8.4**

  - [ ]* 9.6 Write unit tests for theme
    - Test missing theme key defaults to light (Req 8.4)
    - _Requirements: 8.4_

- [ ] 10. Bootstrap and wiring in `js/app.js`
  - [x] 10.1 Implement app bootstrap at the bottom of `js/app.js`
    - On `DOMContentLoaded`: call `Storage.loadState`, restore categories to selector, call `UI.applyTheme` with saved theme, call `UI.renderTransactionList` with saved sort order, call `UI.renderBalance`, call `ChartModule.initChart` and `ChartModule.updateChart`
    - Display `#storage-warning` banner if `loadState` returned an error flag
    - _Requirements: 5.3, 5.4, 6.4, 8.3, 8.4_

  - [x] 10.2 Wire delete button click events (event delegation on `#transaction-list`)
    - Call `AppState.deleteTransaction(id)`, then re-render list, balance, and chart
    - _Requirements: 2.3_

  - [ ]* 10.3 Write integration unit test for full add → render → delete → render cycle
    - Assert DOM state after each step
    - _Requirements: 1.3, 2.3, 3.2, 3.3_

- [x] 11. Responsive layout and mobile polish in `css/style.css`
  - Apply responsive CSS so layout adapts from 320px to 2560px
  - Ensure all interactive controls meet 44×44 CSS px minimum touch target size
  - Set body font size to at least 16px
  - _Requirements: 9.1, 9.2, 9.3_

- [x] 12. Final checkpoint — Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP
- All JavaScript lives in a single `js/app.js` file using the module pattern (plain objects: `Storage`, `AppState`, `UI`, `ChartModule`)
- All styles live in a single `css/style.css` file
- Property tests use [fast-check](https://github.com/dubzzz/fast-check); run with `npx vitest --run`
- Checkpoints ensure incremental validation before moving to the next phase
