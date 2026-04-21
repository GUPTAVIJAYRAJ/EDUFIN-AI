// Expenses Page Specific Functions

function updateExpensesList() {
    const tbody = document.getElementById('expensesList');
    
    if (appData.expenses.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="empty-state">No expenses added yet</td></tr>';
        updateSummary();
        return;
    }

    const sorted = [...appData.expenses].sort((a, b) => new Date(b.date) - new Date(a.date));

    tbody.innerHTML = sorted.map(expense => `
        <tr>
            <td>${formatDate(expense.date)}</td>
            <td>${expense.name}</td>
            <td><span style="background: #3A3F4A; padding: 4px 8px; border-radius: 4px; font-size: 12px;">${expense.category}</span></td>
            <td>${formatCurrency(expense.amount)}</td>
            <td><button onclick="deleteExpense(${expense.id})" class="btn btn-danger" style="padding: 6px 12px; font-size: 12px;">Delete</button></td>
        </tr>
    `).join('');

    updateSummary();
}

function updateSummary() {
    const totals = calculateTotals();
    
    document.getElementById('summaryTotal').textContent = formatCurrency(totals.totalExpenses);
    document.getElementById('summaryCount').textContent = totals.monthExpenses.length;
    
    const average = totals.monthExpenses.length > 0 ? totals.totalExpenses / totals.monthExpenses.length : 0;
    document.getElementById('summaryAverage').textContent = formatCurrency(average);
}

function applyFilters() {
    const category = document.getElementById('filterCategory').value;
    const dateFrom = document.getElementById('filterDateFrom').value;
    const dateTo = document.getElementById('filterDateTo').value;

    const tbody = document.getElementById('expensesList');
    
    let filtered = appData.expenses;

    if (category) {
        filtered = filtered.filter(exp => exp.category === category);
    }

    if (dateFrom) {
        filtered = filtered.filter(exp => exp.date >= dateFrom);
    }

    if (dateTo) {
        filtered = filtered.filter(exp => exp.date <= dateTo);
    }

    if (filtered.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="empty-state">No expenses match your filters</td></tr>';
        return;
    }

    const sorted = [...filtered].sort((a, b) => new Date(b.date) - new Date(a.date));

    tbody.innerHTML = sorted.map(expense => `
        <tr>
            <td>${formatDate(expense.date)}</td>
            <td>${expense.name}</td>
            <td><span style="background: #3A3F4A; padding: 4px 8px; border-radius: 4px; font-size: 12px;">${expense.category}</span></td>
            <td>${formatCurrency(expense.amount)}</td>
            <td><button onclick="deleteExpense(${expense.id})" class="btn btn-danger" style="padding: 6px 12px; font-size: 12px;">Delete</button></td>
        </tr>
    `).join('');
}

function resetFilters() {
    document.getElementById('filterCategory').value = '';
    document.getElementById('filterDateFrom').value = '';
    document.getElementById('filterDateTo').value = '';
    updateExpensesList();
}

// Initialize on page load
window.addEventListener('DOMContentLoaded', () => {
    updateExpensesList();
});
