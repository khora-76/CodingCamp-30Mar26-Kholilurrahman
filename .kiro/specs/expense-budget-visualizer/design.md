# Design Document: Expense & Budget Visualizer

## Overview

The Expense & Budget Visualizer is a single-page, client-side web application built with plain HTML, CSS, and vanilla JavaScript. It requires no build tools, no backend, and no local server — it runs directly from the file system as a standalone `.html` file.

The app allows users to record spending transactions, view a running balance, visualize spending by category via a pie chart (Chart.js from CDN), sort and delete transactions, define custom categories, and toggle between light and dark themes. All state is persisted in `localStorage`.

### Key Design Decisions

- **No framework**: Plain HTML/CSS/JS keeps the app portable and zero-dependency (aside from Chart.js CDN).
- **Single file or minimal file structure**: All logic lives in one `index.html` with inline or co-located `<script>` and `<style>` blocks, or split into `index.html`, `style.css`, `app.js` for maintainability.
- **Module pattern**: JavaScript is organized into logical modules (state, storage, ui, chart) using plain objects/functions — no ES module bundler needed.
- **Chart.js from CDN**: Satisfies Requirement 4.5 without local installation.

---

## Architecture

The app follows a simple unidirectional data flow:

```
User Action → State Mutation → Persist to Storage → Re-render UI
```

```mermaid
flowchart TD
    User([User]) -->|fills form / clicks delete / sorts / toggles theme| EventHandlers
    EventHandlers -->|validate & mutate| AppState
    AppState -->|serialize| Storage[localStorage]
    AppState -->|trigger| Renderer
    Renderer -->|update DOM| TransactionList
    Renderer -->|update DOM| BalanceSummary
    Renderer -->|update Chart.js| PieChart
```

### Layers

| Layer | Responsibility |
|---|---|
| `state.js` (or `AppState` object) | Single source of truth: transactions array, categories array, sort order, theme |
| `storage.js` | Read/write `localStorage`; handle parse errors gracefully |
| `ui.js` | DOM rendering: transaction list, balance, form, sort controls, theme |
| `chart.js` (wrapper) | Initialize and update Chart.js pie chart instance |
| `app.js` (entry) | Wire event listeners, bootstrap on `DOMContentLoaded` |

---

## Components and Interfaces

### Form Component

Renders the add-transaction form and the add-custom-category input.

**Inputs (DOM events):**
- `submit` on transaction form → `addTransaction(name, amount, category)`
- `submit` on category form → `addCategory(name)`

**Validation:**
- Name: non-empty string
- Amount: numeric, > 0
- Category: selected from list
- New category name: non-empty, not a duplicate (case-insensitive)

**Outputs:**
- Calls state mutation functions
- Displays inline validation error messages
- Resets form fields on success

### Transaction List Component

Renders all transactions in the current sort order.

**Interface:**
```js
renderTransactionList(transactions: Transaction[], sortOrder: SortOrder): void
```

Each row shows: item name, amount (formatted as currency), category, delete button.

Empty state: displays a message when `transactions.length === 0`.

### Balance Summary Component

```js
renderBalance(transactions: Transaction[]): void
```

Computes `sum of all amounts` and updates the balance display element.

### Pie Chart Component (Chart.js wrapper)

```js
initChart(canvasId: string): ChartInstance
updateChart(chart: ChartInstance, transactions: Transaction[]): void
```

Groups transactions by category, sums amounts per category, passes data to Chart.js. Shows placeholder/empty state when no transactions exist.

### Storage Module

```js
loadState(): { transactions: Transaction[], categories: string[], sortOrder: SortOrder, theme: Theme }
saveState(state: AppState): void
```

- Uses `JSON.parse` / `JSON.stringify`
- On parse error or missing key: returns default empty state and sets a warning flag
- Warning is displayed to the user on load if storage was unavailable/corrupt

### Theme Toggle

```js
applyTheme(theme: 'light' | 'dark'): void
```

Toggles a CSS class on `<body>` (e.g., `class="dark"`). CSS variables handle all color changes.

### Sort Controls

```js
sortTransactions(transactions: Transaction[], order: SortOrder): Transaction[]
```

`SortOrder` values: `'amount-asc'`, `'amount-desc'`, `'category-asc'`

---

## Data Models

### Transaction

```js
/**
 * @typedef {Object} Transaction
 * @property {string} id        - UUID or timestamp-based unique identifier
 * @property {string} name      - Item name (non-empty)
 * @property {number} amount    - Positive number
 * @property {string} category  - Category label
 */
```

### AppState

```js
/**
 * @typedef {Object} AppState
 * @property {Transaction[]} transactions  - All recorded transactions
 * @property {string[]}      categories   - All categories (default + custom)
 * @property {SortOrder}     sortOrder    - Current sort selection
 * @property {'light'|'dark'} theme       - Current theme
 */
```

### Default Categories

```js
const DEFAULT_CATEGORIES = ['Food', 'Transport', 'Fun'];
```

### SortOrder

```js
/** @typedef {'amount-asc' | 'amount-desc' | 'category-asc'} SortOrder */
```

### Storage Schema

Stored under a single key `expense_visualizer_state` as a JSON string matching `AppState`.

---


## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Valid Transaction Add Round-Trip

*For any* valid transaction (non-empty name, positive numeric amount, non-empty category), adding it via `addTransaction` should result in the transaction appearing in the in-memory state AND being retrievable from `localStorage` with equivalent data.

**Validates: Requirements 1.3, 5.1**

---

### Property 2: Empty Field Submission Is Rejected

*For any* form submission where at least one required field (name, amount, or category) is empty, the transaction list length should remain unchanged and a validation error should be present in the DOM.

**Validates: Requirements 1.4**

---

### Property 3: Invalid Amount Is Rejected

*For any* form submission where the amount is non-positive (≤ 0) or non-numeric, the transaction list length should remain unchanged and a validation error should be present in the DOM.

**Validates: Requirements 1.5**

---

### Property 4: Form Resets After Successful Add

*For any* valid transaction submission, after `addTransaction` completes successfully, all form input fields should be empty/reset to their default state.

**Validates: Requirements 1.6**

---

### Property 5: Transaction List Renders All Required Fields

*For any* transaction in the state, the rendered transaction list HTML should contain that transaction's name, amount, and category as visible text.

**Validates: Requirements 2.1**

---

### Property 6: Delete Removes From State and Storage

*For any* transaction that exists in the transaction list, calling `deleteTransaction(id)` should result in that transaction no longer appearing in the in-memory state AND no longer being present in the serialized `localStorage` data.

**Validates: Requirements 2.3, 5.2**

---

### Property 7: Balance Invariant

*For any* set of transactions (including the empty set), the displayed balance should always equal the arithmetic sum of all transaction amounts. This holds after any add, delete, or load operation.

**Validates: Requirements 3.2, 3.3, 3.4**

---

### Property 8: Chart Data Reflects Current Transactions

*For any* set of transactions, the data passed to Chart.js should group amounts by category such that for each category, the chart value equals the sum of all transaction amounts in that category. This holds after any add, delete, or load operation.

**Validates: Requirements 4.1, 4.2, 4.3, 4.4**

---

### Property 9: App State Round-Trip Through Storage

*For any* app state (transactions array, categories array, sort order, theme), serializing it to `localStorage` via `saveState` and then deserializing it via `loadState` should produce an equivalent state object.

**Validates: Requirements 5.3**

---

### Property 10: Category Add Round-Trip

*For any* valid (non-empty, non-duplicate) custom category name, adding it via `addCategory` should result in it appearing in the in-memory categories list AND being restored after a `saveState`/`loadState` cycle.

**Validates: Requirements 6.2, 6.3, 6.4**

---

### Property 11: Invalid Category Is Rejected

*For any* category submission that is either an empty/whitespace string or a name already present in the categories list (case-insensitive), the categories list length should remain unchanged and a validation error should be present in the DOM.

**Validates: Requirements 6.5**

---

### Property 12: Sort Order Correctness

*For any* non-empty list of transactions and any valid `SortOrder` value, `sortTransactions(transactions, order)` should return a list where every adjacent pair satisfies the ordering predicate for that sort order (amount ascending, amount descending, or category alphabetical).

**Validates: Requirements 7.2, 7.3**

---

### Property 13: Theme Toggle Applies Correct Class

*For any* theme value (`'light'` or `'dark'`), calling `applyTheme(theme)` should result in the `<body>` element having the `dark` class if and only if the theme is `'dark'`.

**Validates: Requirements 8.2**

---

### Property 14: Theme Persistence Round-Trip

*For any* theme value, saving it via `saveState` and then loading via `loadState` should restore the same theme. When no theme is stored, `loadState` should return `'light'` as the default.

**Validates: Requirements 8.3, 8.4**

---

## Error Handling

| Scenario | Handling |
|---|---|
| `localStorage` unavailable (e.g., private browsing, quota exceeded) | Catch the exception in `saveState`/`loadState`, initialize with empty state, display a non-blocking warning banner |
| Malformed JSON in `localStorage` | `JSON.parse` wrapped in try/catch; on error, return default empty state and show warning |
| Empty/whitespace transaction name | Inline form error, no state mutation |
| Non-positive or non-numeric amount | Inline form error, no state mutation |
| Empty or duplicate category name | Inline form error, no state mutation |
| Chart.js CDN fails to load | Chart canvas shows a fallback text message ("Chart unavailable") |
| Transaction ID collision | IDs generated as `Date.now() + Math.random()` string; collision probability negligible for single-user local app |

---

## Testing Strategy

### Dual Testing Approach

Both unit tests and property-based tests are required. They are complementary:
- Unit tests catch concrete bugs with specific known inputs and edge cases.
- Property-based tests verify general correctness across a wide range of generated inputs.

### Property-Based Testing

**Library**: [fast-check](https://github.com/dubzzz/fast-check) (JavaScript, works in browser and Node.js, no build required with a CDN or npm install for test environment).

**Configuration**: Each property test runs a minimum of **100 iterations**.

**Tag format** (comment above each test):
```
// Feature: expense-budget-visualizer, Property N: <property_text>
```

Each correctness property from the design document maps to exactly one property-based test:

| Property | Test Description | fast-check Arbitraries |
|---|---|---|
| P1 | Valid transaction add round-trip | `fc.string()`, `fc.float({min:0.01})`, `fc.constantFrom(...categories)` |
| P2 | Empty field submission rejected | `fc.record` with at least one empty field |
| P3 | Invalid amount rejected | `fc.oneof(fc.constant(0), fc.float({max:0}), fc.string())` |
| P4 | Form resets after add | Same as P1 |
| P5 | Transaction list renders all fields | `fc.array(transactionArb)` |
| P6 | Delete removes from state and storage | `fc.array(transactionArb, {minLength:1})` + pick random index |
| P7 | Balance invariant | `fc.array(transactionArb)` |
| P8 | Chart data groups by category | `fc.array(transactionArb)` |
| P9 | State round-trip through storage | `fc.record({transactions, categories, sortOrder, theme})` |
| P10 | Category add round-trip | `fc.string({minLength:1})` filtered for non-duplicate |
| P11 | Invalid category rejected | `fc.oneof(fc.constant(''), fc.string().filter(isWhitespace), existingCategoryArb)` |
| P12 | Sort order correctness | `fc.array(transactionArb, {minLength:2})`, `fc.constantFrom('amount-asc','amount-desc','category-asc')` |
| P13 | Theme toggle applies correct class | `fc.constantFrom('light','dark')` |
| P14 | Theme persistence round-trip | `fc.constantFrom('light','dark')` + null/undefined storage case |

### Unit Tests

Unit tests focus on:
- **Specific examples**: Default categories present on init (1.2), empty-state message shown (2.4), balance element present in DOM (3.1), sort controls present (7.1), theme toggle present (8.1), custom category input present (6.1).
- **Edge cases**: Malformed `localStorage` JSON initializes empty state with warning (5.4), missing theme key defaults to light (8.4), empty transaction list shows zero balance (3.4), empty transaction list shows chart placeholder (4.4).
- **Integration**: Full add → render → delete → render cycle with DOM assertions.

### Test File Structure

```
tests/
  unit/
    storage.test.js      # loadState, saveState, error handling
    state.test.js        # addTransaction, deleteTransaction, addCategory
    balance.test.js      # computeBalance
    chart.test.js        # buildChartData
    sort.test.js         # sortTransactions
    theme.test.js        # applyTheme
  property/
    transactions.prop.js # P1–P6
    balance.prop.js      # P7
    chart.prop.js        # P8
    storage.prop.js      # P9
    categories.prop.js   # P10–P11
    sort.prop.js         # P12
    theme.prop.js        # P13–P14
```

### Test Runner

[Vitest](https://vitest.dev/) (or Jest) with `--run` flag for single-pass execution. fast-check integrates with both.

```bash
npx vitest --run
```
