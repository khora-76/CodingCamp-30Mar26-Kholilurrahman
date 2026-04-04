# Requirements Document

## Introduction

The Expense & Budget Visualizer is a mobile-friendly, client-side web application that helps users track daily spending. It provides a real-time balance summary, a scrollable transaction history, and a visual pie chart of spending by category. All data is persisted in the browser's Local Storage with no backend required. The app is built with plain HTML, CSS, and vanilla JavaScript, and works as a standalone web page or browser extension across modern browsers.

## Glossary

- **App**: The Expense & Budget Visualizer web application
- **Transaction**: A single spending record consisting of a name, amount, and category
- **Category**: A label grouping transactions (e.g., Food, Transport, Fun, or a user-defined custom category)
- **Balance**: The running total of all transaction amounts
- **Chart**: The pie chart visualizing spending distribution by category
- **Transaction_List**: The scrollable UI component displaying all recorded transactions
- **Form**: The input form used to add new transactions
- **Storage**: The browser's Local Storage API used to persist transaction data
- **Theme**: The visual color scheme of the App (light or dark mode)

---

## Requirements

### Requirement 1: Add a Transaction

**User Story:** As a user, I want to fill in a form with an item name, amount, and category, so that I can record a new spending transaction.

#### Acceptance Criteria

1. THE Form SHALL provide an item name text field, a numeric amount field, and a category selector.
2. THE Form SHALL include the default categories: Food, Transport, and Fun.
3. WHEN the user submits the Form with all fields filled and a valid positive amount, THE App SHALL add the Transaction to the Transaction_List and persist it to Storage.
4. IF the user submits the Form with any field empty, THEN THE Form SHALL display a validation error message indicating which field is missing.
5. IF the user submits the Form with a non-positive or non-numeric amount, THEN THE Form SHALL display a validation error message indicating the amount is invalid.
6. WHEN a Transaction is successfully added, THE Form SHALL reset all fields to their default empty state.

---

### Requirement 2: View and Delete Transactions

**User Story:** As a user, I want to see a scrollable list of all my transactions and be able to delete any of them, so that I can review and correct my spending history.

#### Acceptance Criteria

1. THE Transaction_List SHALL display each Transaction's item name, amount, and category.
2. THE Transaction_List SHALL be scrollable when the number of transactions exceeds the visible area.
3. WHEN the user deletes a Transaction, THE App SHALL remove it from the Transaction_List and from Storage.
4. WHEN the Transaction_List is empty, THE App SHALL display an empty-state message indicating no transactions have been recorded.

---

### Requirement 3: Display Total Balance

**User Story:** As a user, I want to see my total spending balance at the top of the page, so that I always know how much I have spent in total.

#### Acceptance Criteria

1. THE App SHALL display the total Balance at the top of the page at all times.
2. WHEN a Transaction is added, THE App SHALL recalculate and update the displayed Balance immediately.
3. WHEN a Transaction is deleted, THE App SHALL recalculate and update the displayed Balance immediately.
4. WHEN the Transaction_List is empty, THE App SHALL display a Balance of zero.

---

### Requirement 4: Visual Spending Chart

**User Story:** As a user, I want to see a pie chart of my spending by category, so that I can understand how my money is distributed across categories.

#### Acceptance Criteria

1. THE Chart SHALL display spending distribution as a pie chart grouped by Category.
2. WHEN a Transaction is added, THE Chart SHALL update automatically to reflect the new spending distribution.
3. WHEN a Transaction is deleted, THE Chart SHALL update automatically to reflect the revised spending distribution.
4. WHEN the Transaction_List is empty, THE Chart SHALL display an empty or placeholder state.
5. THE App SHALL render the Chart using Chart.js loaded from a CDN, requiring no local installation.

---

### Requirement 5: Persist Data Across Sessions

**User Story:** As a user, I want my transactions to be saved between browser sessions, so that I do not lose my spending history when I close or refresh the page.

#### Acceptance Criteria

1. WHEN a Transaction is added, THE Storage SHALL persist the updated transaction list to Local Storage.
2. WHEN a Transaction is deleted, THE Storage SHALL persist the updated transaction list to Local Storage.
3. WHEN the App loads, THE App SHALL read all previously saved transactions from Storage and render them in the Transaction_List, Balance, and Chart.
4. IF Local Storage is unavailable or returns malformed data, THEN THE App SHALL initialize with an empty transaction list and display a warning message to the user.

---

### Requirement 6: Custom Categories

**User Story:** As a user, I want to add my own spending categories, so that I can track expenses beyond the default options.

#### Acceptance Criteria

1. THE Form SHALL provide an input to create a new custom Category.
2. WHEN the user submits a new custom Category name, THE App SHALL add it to the category selector in the Form.
3. WHEN a custom Category is added, THE App SHALL persist the updated category list to Storage.
4. WHEN the App loads, THE App SHALL restore all previously saved custom categories from Storage.
5. IF the user submits an empty or duplicate Category name, THEN THE Form SHALL display a validation error and not add the Category.

---

### Requirement 7: Sort Transactions

**User Story:** As a user, I want to sort my transaction list by amount or category, so that I can quickly find and analyze my spending.

#### Acceptance Criteria

1. THE Transaction_List SHALL provide sort controls allowing the user to sort by amount (ascending or descending) and by category (alphabetical).
2. WHEN the user selects a sort option, THE Transaction_List SHALL re-render all transactions in the selected order immediately.
3. WHEN a new Transaction is added while a sort order is active, THE Transaction_List SHALL insert the new Transaction in the correct sorted position.

---

### Requirement 8: Dark/Light Mode Toggle

**User Story:** As a user, I want to switch between dark and light mode, so that I can use the app comfortably in different lighting conditions.

#### Acceptance Criteria

1. THE App SHALL provide a toggle control to switch between light Theme and dark Theme.
2. WHEN the user activates the toggle, THE App SHALL apply the selected Theme to all UI elements immediately.
3. WHEN the App loads, THE App SHALL restore the user's last selected Theme from Storage.
4. IF no Theme preference is stored, THEN THE App SHALL default to the light Theme.

---

### Requirement 9: Mobile-Friendly Layout

**User Story:** As a user, I want the app to work well on my phone, so that I can track expenses on the go.

#### Acceptance Criteria

1. THE App SHALL use a responsive layout that adapts to screen widths from 320px to 2560px.
2. THE App SHALL render all interactive controls at a minimum touch target size of 44x44 CSS pixels.
3. THE App SHALL use a readable font size of at least 16px for body text on mobile viewports.
4. THE App SHALL load and be fully interactive within 3 seconds on a standard mobile connection.

---

### Requirement 10: Browser Compatibility

**User Story:** As a developer, I want the app to work across all modern browsers, so that users are not restricted to a specific browser.

#### Acceptance Criteria

1. THE App SHALL function correctly in the current stable versions of Chrome, Firefox, Edge, and Safari.
2. THE App SHALL use only standard HTML5, CSS3, and ES6+ JavaScript features supported by all target browsers.
3. THE App SHALL operate as a standalone web page opened directly from the file system without requiring a local server.
