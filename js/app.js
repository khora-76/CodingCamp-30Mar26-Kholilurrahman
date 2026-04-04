/**
 * @typedef {Object} Transaction
 * @property {string} id       - UUID or timestamp-based unique identifier
 * @property {string} name     - Item name (non-empty)
 * @property {number} amount   - Positive number
 * @property {string} category - Category label
 */

/**
 * @typedef {'amount-asc' | 'amount-desc' | 'category-asc'} SortOrder
 */

/**
 * @typedef {Object} AppState
 * @property {Transaction[]}  transactions - All recorded transactions
 * @property {string[]}       categories   - All categories (default + custom)
 * @property {SortOrder}      sortOrder    - Current sort selection
 * @property {'light'|'dark'} theme        - Current theme
 */

/**
 * @typedef {'light' | 'dark'} Theme
 */

const DEFAULT_CATEGORIES = ['Food', 'Transport', 'Fun'];

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ---------------------------------------------------------------------------
// Storage module
// ---------------------------------------------------------------------------

const Storage = {
  STORAGE_KEY: 'expense_visualizer_state',
  _hasError: false,

  loadState() {
    const defaultState = {
      transactions: [],
      categories: [...DEFAULT_CATEGORIES],
      sortOrder: 'amount-asc',
      theme: 'light',
    };
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      if (raw === null) {
        return defaultState;
      }
      return JSON.parse(raw);
    } catch (e) {
      this._hasError = true;
      return defaultState;
    }
  },

  saveState(state) {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      this._hasError = true;
    }
  },
};

// ---------------------------------------------------------------------------
// AppState module
// ---------------------------------------------------------------------------

const AppState = {
  transactions: [],
  categories: [...DEFAULT_CATEGORIES],
  sortOrder: 'amount-asc',
  theme: 'light',

  addTransaction(name, amount, category) {
    const id = String(Date.now()) + String(Math.random());
    this.transactions.push({ id, name, amount: Number(amount), category });
    Storage.saveState(this);
  },

  deleteTransaction(id) {
    this.transactions = this.transactions.filter(t => t.id !== id);
    Storage.saveState(this);
  },

  addCategory(name) {
    this.categories.push(name);
    Storage.saveState(this);
  },

  sortTransactions(transactions, order) {
    const arr = [...transactions];
    if (order === 'amount-asc') {
      arr.sort((a, b) => a.amount - b.amount);
    } else if (order === 'amount-desc') {
      arr.sort((a, b) => b.amount - a.amount);
    } else if (order === 'category-asc') {
      arr.sort((a, b) => a.category.localeCompare(b.category));
    }
    return arr;
  },
};

// ---------------------------------------------------------------------------
// UI module
// ---------------------------------------------------------------------------

const UI = {
  _chart: null,

  clearErrors() {
    document.querySelectorAll('.field-error').forEach(el => (el.textContent = ''));
  },

  showError(id, message) {
    const el = document.getElementById(id);
    if (el) el.textContent = message;
  },

  handleTransactionSubmit(e) {
    e.preventDefault();
    UI.clearErrors();

    const name = document.getElementById('item-name').value.trim();
    const amountRaw = document.getElementById('item-amount').value.trim();
    const category = document.getElementById('item-category').value;

    let valid = true;

    if (!name) {
      UI.showError('name-error', 'Item name is required.');
      valid = false;
    }

    const amount = parseFloat(amountRaw);
    if (!amountRaw || isNaN(amount) || amount <= 0) {
      UI.showError('amount-error', 'Please enter a valid positive amount.');
      valid = false;
    }

    if (!category) {
      UI.showError('category-error', 'Please select a category.');
      valid = false;
    }

    if (!valid) return;

    AppState.addTransaction(name, amount, category);
    e.target.reset();
    UI.renderTransactionList(AppState.transactions, AppState.sortOrder);
    UI.renderBalance(AppState.transactions);
    if (UI._chart) ChartModule.updateChart(UI._chart, AppState.transactions);
  },

  handleCategorySubmit(e) {
    e.preventDefault();
    const input = document.getElementById('custom-category');
    const name = input.value.trim();

    document.getElementById('custom-category-error').textContent = '';

    if (!name) {
      document.getElementById('custom-category-error').textContent = 'Category name cannot be empty.';
      return;
    }

    const duplicate = AppState.categories.some(
      c => c.toLowerCase() === name.toLowerCase()
    );
    if (duplicate) {
      document.getElementById('custom-category-error').textContent = 'Category already exists.';
      return;
    }

    AppState.addCategory(name);

    const select = document.getElementById('item-category');
    const option = document.createElement('option');
    option.value = name;
    option.textContent = name;
    select.appendChild(option);

    e.target.reset();
  },

  renderTransactionList(transactions, sortOrder) {
    const list = document.getElementById('transaction-list');
    const emptyState = document.getElementById('empty-state');
    const sorted = AppState.sortTransactions(transactions, sortOrder);

    Array.from(list.querySelectorAll('.transaction-item')).forEach(el => el.remove());

    if (sorted.length === 0) {
      if (emptyState) emptyState.style.display = '';
      return;
    }

    if (emptyState) emptyState.style.display = 'none';

    sorted.forEach(t => {
      const li = document.createElement('li');
      li.className = 'transaction-item';
      li.dataset.id = t.id;
      li.innerHTML =
        '<span class="t-name">' + escapeHtml(t.name) + '</span>' +
        '<span class="t-amount">$' + Number(t.amount).toFixed(2) + '</span>' +
        '<span class="t-category">' + escapeHtml(t.category) + '</span>' +
        '<button class="btn btn-delete" data-id="' + t.id + '" aria-label="Delete ' + escapeHtml(t.name) + '">Delete</button>';
      list.appendChild(li);
    });
  },

  computeBalance(transactions) {
    return transactions.reduce((sum, t) => sum + t.amount, 0);
  },

  renderBalance(transactions) {
    const total = UI.computeBalance(transactions);
    const el = document.getElementById('balance-display');
    if (el) el.textContent = '$' + total.toFixed(2);
  },

  applyTheme(theme) {
    if (theme === 'dark') {
      document.body.classList.add('dark');
    } else {
      document.body.classList.remove('dark');
    }
    const btn = document.getElementById('theme-toggle');
    if (btn) btn.textContent = theme === 'dark' ? '\u2600\uFE0F Light Mode' : '\uD83C\uDF19 Dark Mode';
  },
};

// ---------------------------------------------------------------------------
// ChartModule
// ---------------------------------------------------------------------------

const ChartModule = {
  initChart(canvasId) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return null;

    if (typeof Chart === 'undefined') {
      canvas.insertAdjacentHTML('afterend', '<p class="chart-unavailable">Chart unavailable</p>');
      return null;
    }

    try {
      return new Chart(canvas, {
        type: 'pie',
        data: { labels: [], datasets: [{ data: [], backgroundColor: [] }] },
        options: {
          responsive: true,
          plugins: { legend: { position: 'bottom' } },
        },
      });
    } catch (e) {
      canvas.insertAdjacentHTML('afterend', '<p class="chart-unavailable">Chart unavailable</p>');
      return null;
    }
  },

  updateChart(chart, transactions) {
    const placeholder = document.getElementById('chart-placeholder');

    if (!chart) return;

    if (transactions.length === 0) {
      chart.data.labels = [];
      chart.data.datasets[0].data = [];
      chart.data.datasets[0].backgroundColor = [];
      chart.update();
      if (placeholder) placeholder.style.display = '';
      return;
    }

    if (placeholder) placeholder.style.display = 'none';

    const totals = {};
    transactions.forEach(t => {
      totals[t.category] = (totals[t.category] || 0) + t.amount;
    });

    const labels = Object.keys(totals);
    const data = labels.map(l => totals[l]);
    const colors = [
      '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0',
      '#9966FF', '#FF9F40', '#C9CBCF', '#7BC8A4',
    ];

    chart.data.labels = labels;
    chart.data.datasets[0].data = data;
    chart.data.datasets[0].backgroundColor = labels.map((_, i) => colors[i % colors.length]);
    chart.update();
  },
};

// ---------------------------------------------------------------------------
// Bootstrap
// ---------------------------------------------------------------------------

document.addEventListener('DOMContentLoaded', function () {
  // Load persisted state
  const saved = Storage.loadState();
  AppState.transactions = saved.transactions || [];
  AppState.categories = saved.categories || [...DEFAULT_CATEGORIES];
  AppState.sortOrder = saved.sortOrder || 'amount-asc';
  AppState.theme = saved.theme || 'light';

  // Show storage warning if needed
  if (Storage._hasError) {
    const warning = document.getElementById('storage-warning');
    if (warning) warning.classList.remove('hidden');
  }

  // Restore custom categories to selector
  const select = document.getElementById('item-category');
  if (select) {
    AppState.categories.forEach(cat => {
      if (!DEFAULT_CATEGORIES.includes(cat)) {
        const option = document.createElement('option');
        option.value = cat;
        option.textContent = cat;
        select.appendChild(option);
      }
    });
  }

  // Apply saved theme
  UI.applyTheme(AppState.theme);

  // Render initial state
  UI.renderTransactionList(AppState.transactions, AppState.sortOrder);
  UI.renderBalance(AppState.transactions);

  // Init chart
  UI._chart = ChartModule.initChart('spending-chart');
  ChartModule.updateChart(UI._chart, AppState.transactions);

  // Sort control
  const sortSelect = document.getElementById('sort-order');
  if (sortSelect) {
    sortSelect.value = AppState.sortOrder;
    sortSelect.addEventListener('change', function () {
      AppState.sortOrder = this.value;
      Storage.saveState(AppState);
      UI.renderTransactionList(AppState.transactions, AppState.sortOrder);
    });
  }

  // Theme toggle
  const themeBtn = document.getElementById('theme-toggle');
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      AppState.theme = AppState.theme === 'dark' ? 'light' : 'dark';
      Storage.saveState(AppState);
      UI.applyTheme(AppState.theme);
    });
  }

  // Transaction form
  const txForm = document.getElementById('transaction-form');
  if (txForm) txForm.addEventListener('submit', UI.handleTransactionSubmit);

  // Category form
  const catForm = document.getElementById('category-form');
  if (catForm) catForm.addEventListener('submit', UI.handleCategorySubmit);

  // Delete (event delegation)
  const txList = document.getElementById('transaction-list');
  if (txList) {
    txList.addEventListener('click', function (e) {
      const btn = e.target.closest('.btn-delete');
      if (!btn) return;
      const id = btn.dataset.id;
      AppState.deleteTransaction(id);
      UI.renderTransactionList(AppState.transactions, AppState.sortOrder);
      UI.renderBalance(AppState.transactions);
      ChartModule.updateChart(UI._chart, AppState.transactions);
    });
  }
});
