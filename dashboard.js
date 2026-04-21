// Dashboard Page Specific Functions

let expenseChart = null;
let incomeExpenseChart = null;

function initCharts() {
    // Expense Distribution Chart
    const expenseCtx = document.getElementById('expenseChart');
    if (expenseCtx) {
        if (expenseChart) expenseChart.destroy();
        
        const categories = {};
        appData.expenses.forEach(expense => {
            categories[expense.category] = (categories[expense.category] || 0) + expense.amount;
        });

        expenseChart = new Chart(expenseCtx, {
            type: 'doughnut',
            data: {
                labels: Object.keys(categories) || ['No Data'],
                datasets: [{
                    data: Object.values(categories) || [0],
                    backgroundColor: [
                        '#3A5F8A', '#6AB187', '#F4A261', '#E76F51',
                        '#2A9D8F', '#FFC300', '#FF5733', '#C70039'
                    ],
                    borderColor: '#1A1E27',
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            color: '#A0A0A0',
                            padding: 15,
                            font: { size: 12 }
                        }
                    }
                }
            }
        });
    }

    // Income vs Expenses Chart
    const incomeExpenseCtx = document.getElementById('incomeExpenseChart');
    if (incomeExpenseCtx) {
        if (incomeExpenseChart) incomeExpenseChart.destroy();
        
        const totals = calculateTotals();

        incomeExpenseChart = new Chart(incomeExpenseCtx, {
            type: 'bar',
            data: {
                labels: ['Monthly Income', 'Total Expenses', 'Savings'],
                datasets: [{
                    label: 'Amount (₹)',
                    data: [
                        appData.monthlyIncome,
                        totals.totalExpenses,
                        totals.savings
                    ],
                    backgroundColor: [
                        '#2A9D8F',
                        '#E76F51',
                        '#6AB187'
                    ],
                    borderRadius: 8,
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                indexAxis: 'y',
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    x: {
                        grid: {
                            color: '#3A3F4A'
                        },
                        ticks: {
                            color: '#A0A0A0'
                        }
                    },
                    y: {
                        grid: {
                            display: false
                        },
                        ticks: {
                            color: '#A0A0A0'
                        }
                    }
                }
            }
        });
    }
}

function updateDashboard() {
    const totals = calculateTotals();
    
    document.getElementById('totalBalance').textContent = formatCurrency(Math.max(0, totals.savings));
    document.getElementById('totalIncome').textContent = formatCurrency(appData.monthlyIncome);
    document.getElementById('totalExpenses').textContent = formatCurrency(totals.totalExpenses);
    document.getElementById('savingsRate').textContent = totals.savingsRate.toFixed(1) + '%';

    // Quick Statistics
    const avgDaily = totals.monthExpenses.length > 0 ? totals.totalExpenses / 30 : 0;
    document.getElementById('avgDailyExpense').textContent = formatCurrency(avgDaily);

    // Top Category
    const categories = {};
    totals.monthExpenses.forEach(exp => {
        categories[exp.category] = (categories[exp.category] || 0) + exp.amount;
    });
    const topCategory = Object.entries(categories).sort((a, b) => b[1] - a[1])[0];
    document.getElementById('topCategory').textContent = topCategory ? topCategory[0] : 'N/A';

    // Days Left
    const today = new Date();
    const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0);
    const daysLeft = lastDay.getDate() - today.getDate();
    document.getElementById('daysLeft').textContent = daysLeft + ' days';

    // Budget Health
    const totalBudget = Object.values(appData.budgets).reduce((a, b) => a + b, 0);
    const budgetHealth = totals.totalExpenses <= totalBudget ? 'Good' : 'Caution';
    document.getElementById('budgetHealth').textContent = budgetHealth;

    initCharts();
}

// Initialize on page load
window.addEventListener('DOMContentLoaded', () => {
    updateDashboard();
});
