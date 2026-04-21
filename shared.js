// ===== SHARED DATA MANAGEMENT =====

// Global App Data
let appData = {
    balance: 0,
    monthlyIncome: 0,
    expenses: [],
    budgets: {},
    goals: [],
    transactions: []
};

// Load data from localStorage
function loadData() {
    const saved = localStorage.getItem('edufinaiData');
    if (saved) {
        appData = JSON.parse(saved);
    }
}

// Save data to localStorage
function saveData() {
    localStorage.setItem('edufinaiData', JSON.stringify(appData));
}

// Initialize on page load
window.addEventListener('DOMContentLoaded', () => {
    loadData();
});

// Auto-save every 30 seconds
setInterval(saveData, 30000);

// ===== COMMON FUNCTIONS =====

// Add Expense
function addExpense() {
    const name = document.getElementById('expenseName').value.trim();
    const amount = parseFloat(document.getElementById('expenseAmount').value);
    const category = document.getElementById('expenseCategory').value;
    const date = document.getElementById('expenseDate').value;

    if (!name || !amount || !category || !date) {
        alert('Please fill all fields');
        return;
    }

    appData.expenses.push({
        id: Date.now(),
        name,
        amount,
        category,
        date
    });

    saveData();

    document.getElementById('expenseName').value = '';
    document.getElementById('expenseAmount').value = '';
    document.getElementById('expenseCategory').value = '';
    document.getElementById('expenseDate').value = '';

    alert('✅ Expense added successfully!');
    
    // Refresh page if functions exist
    if (typeof updateExpensesList === 'function') updateExpensesList();
    if (typeof updateDashboard === 'function') updateDashboard();
}

// Delete Expense
function deleteExpense(id) {
    if (confirm('Are you sure you want to delete this expense?')) {
        appData.expenses = appData.expenses.filter(exp => exp.id !== id);
        saveData();
        if (typeof updateExpensesList === 'function') updateExpensesList();
        if (typeof updateDashboard === 'function') updateDashboard();
    }
}

// Set Monthly Income
function setMonthlyIncome() {
    const income = parseFloat(document.getElementById('monthlyIncome').value);
    if (!income || income <= 0) {
        alert('Please enter a valid income amount');
        return;
    }

    appData.monthlyIncome = income;
    saveData();
    alert('✅ Monthly income set to ₹' + income.toLocaleString('en-IN', {maximumFractionDigits: 0}));
    document.getElementById('monthlyIncome').value = '';
    
    if (typeof updateDashboard === 'function') updateDashboard();
    if (typeof updateBudgetDisplay === 'function') updateBudgetDisplay();
    if (typeof initCharts === 'function') initCharts();
    if (typeof updateBudgetChart === 'function') updateBudgetChart();
}

// Add Budget Category
function addBudgetCategory() {
    const category = document.getElementById('budgetCategory').value.trim();
    const amount = parseFloat(document.getElementById('budgetAmount').value);

    if (!category || !amount || amount <= 0) {
        alert('Please fill all fields with valid values');
        return;
    }

    appData.budgets[category] = amount;
    saveData();

    document.getElementById('budgetCategory').value = '';
    document.getElementById('budgetAmount').value = '';

    alert('✅ Budget category added successfully!');
    
    if (typeof updateBudgetDisplay === 'function') updateBudgetDisplay();
    if (typeof updateBudgetChart === 'function') updateBudgetChart();
    if (typeof updateDashboard === 'function') updateDashboard();
}

// Delete Budget Category
function deleteBudgetCategory(category) {
    if (confirm(`Delete budget for ${category}?`)) {
        delete appData.budgets[category];
        saveData();
        if (typeof updateBudgetDisplay === 'function') updateBudgetDisplay();
        if (typeof updateBudgetChart === 'function') updateBudgetChart();
        if (typeof updateDashboard === 'function') updateDashboard();
    }
}

// Add Goal
function addGoal() {
    const name = document.getElementById('goalName').value.trim();
    const amount = parseFloat(document.getElementById('goalAmount').value);
    const deadline = document.getElementById('goalDeadline').value;

    if (!name || !amount || !deadline || amount <= 0) {
        alert('Please fill all fields with valid values');
        return;
    }

    appData.goals.push({
        id: Date.now(),
        name,
        targetAmount: amount,
        savedAmount: 0,
        deadline,
        createdDate: new Date().toISOString()
    });

    saveData();

    document.getElementById('goalName').value = '';
    document.getElementById('goalAmount').value = '';
    document.getElementById('goalDeadline').value = '';

    alert('✅ Goal created successfully!');
    
    if (typeof updateGoalsDisplay === 'function') updateGoalsDisplay();
    if (typeof updateDashboard === 'function') updateDashboard();
}

// Quick Goal Template
function quickGoal(goalName, amount) {
    document.getElementById('goalName').value = goalName;
    document.getElementById('goalAmount').value = amount;
    const today = new Date();
    const nextMonth = new Date(today.setMonth(today.getMonth() + 1));
    document.getElementById('goalDeadline').valueAsDate = nextMonth;
    
    if (confirm(`Create goal: ${goalName} - ₹${amount}?`)) {
        addGoal();
    }
}

// Delete Goal
function deleteGoal(id) {
    if (confirm('Are you sure you want to delete this goal?')) {
        appData.goals = appData.goals.filter(goal => goal.id !== id);
        saveData();
        if (typeof updateGoalsDisplay === 'function') updateGoalsDisplay();
        if (typeof updateDashboard === 'function') updateDashboard();
    }
}

// Add Savings to Goal
function addSavingsToGoal(goalId) {
    const input = document.getElementById(`goalAmount_${goalId}`);
    const amount = parseFloat(input.value);

    if (!amount || amount <= 0) {
        alert('Please enter a valid amount');
        return;
    }

    const goal = appData.goals.find(g => g.id === goalId);
    if (goal) {
        goal.savedAmount = Math.min(goal.savedAmount + amount, goal.targetAmount);
        if (goal.savedAmount >= goal.targetAmount) {
            alert(`🎉 Congratulations! You've reached your goal: ${goal.name}`);
        }
        saveData();
        if (typeof updateGoalsDisplay === 'function') updateGoalsDisplay();
        if (typeof updateDashboard === 'function') updateDashboard();
    }
}

// ===== UTILITY FUNCTIONS =====

// Format currency
function formatCurrency(amount) {
    return '₹' + amount.toLocaleString('en-IN', {maximumFractionDigits: 2});
}

// Format date
function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('en-IN');
}

// Get current month filter
function getCurrentMonthExpenses() {
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth();
    
    return appData.expenses.filter(exp => {
        const expDate = new Date(exp.date);
        return expDate.getFullYear() === year && expDate.getMonth() === month;
    });
}

// Calculate totals
function calculateTotals() {
    const monthExpenses = getCurrentMonthExpenses();
    const totalExpenses = monthExpenses.reduce((sum, exp) => sum + exp.amount, 0);
    const savings = appData.monthlyIncome - totalExpenses;
    const savingsRate = appData.monthlyIncome > 0 ? (savings / appData.monthlyIncome) * 100 : 0;

    return {
        totalExpenses,
        savings,
        savingsRate,
        monthExpenses
    };
}

// Set date input to today
function setDateToToday() {
    if (document.getElementById('expenseDate')) {
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('expenseDate').value = today;
    }
}

// Set deadline to next month
function setDeadlineToNextMonth() {
    if (document.getElementById('goalDeadline')) {
        const today = new Date();
        const nextMonth = new Date(today.setMonth(today.getMonth() + 1));
        document.getElementById('goalDeadline').valueAsDate = nextMonth;
    }
}

// Initialize on page load
window.addEventListener('load', () => {
    setDateToToday();
    setDeadlineToNextMonth();
});
