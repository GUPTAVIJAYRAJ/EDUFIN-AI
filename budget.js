// Budget Page Specific Functions

let budgetChart = null;

function updateBudgetDisplay() {
    const budgetList = document.getElementById('budgetList');
    
    if (Object.keys(appData.budgets).length === 0) {
        budgetList.innerHTML = '<p style="color: #A0A0A0;">No budget categories yet. Add one to get started!</p>';
        return;
    }

    const categories = {};
    appData.expenses.forEach(exp => {
        categories[exp.category] = (categories[exp.category] || 0) + exp.amount;
    });

    budgetList.innerHTML = Object.entries(appData.budgets).map(([category, budgetAmount]) => {
        const spent = categories[category] || 0;
        const percentage = (spent / budgetAmount) * 100;
        const remaining = budgetAmount - spent;
        const statusColor = percentage > 100 ? '#E76F51' : percentage > 80 ? '#F4A261' : '#2A9D8F';

        return `
            <div class="budget-item">
                <div class="budget-info">
                    <h4>${category}</h4>
                    <p>Spent: ${formatCurrency(spent)} / ${formatCurrency(budgetAmount)}</p>
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${Math.min(percentage, 100)}%; background: ${statusColor};"></div>
                    </div>
                    <p style="font-size: 12px; color: ${remaining < 0 ? '#E76F51' : '#2A9D8F'};">
                        ${remaining >= 0 ? `Remaining: ${formatCurrency(remaining)}` : `Overspent: ${formatCurrency(Math.abs(remaining))}`}
                    </p>
                </div>
                <div class="budget-actions">
                    <button onclick="deleteBudgetCategory('${category}')" class="btn btn-danger">Delete</button>
                </div>
            </div>
        `;
    }).join('');

    updateBudgetChart();
}

function updateBudgetChart() {
    const budgetCtx = document.getElementById('budgetChart');
    if (!budgetCtx) return;

    if (budgetChart) budgetChart.destroy();

    const categories = {};
    appData.expenses.forEach(exp => {
        categories[exp.category] = (categories[exp.category] || 0) + exp.amount;
    });

    const labels = Object.keys(appData.budgets);
    const budgeted = Object.values(appData.budgets);
    const spent = labels.map(cat => categories[cat] || 0);

    budgetChart = new Chart(budgetCtx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Budgeted',
                    data: budgeted,
                    backgroundColor: '#6AB187',
                    borderRadius: 8
                },
                {
                    label: 'Spent',
                    data: spent,
                    backgroundColor: '#F4A261',
                    borderRadius: 8
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    position: 'top',
                    labels: {
                        color: '#A0A0A0'
                    }
                }
            },
            scales: {
                x: {
                    grid: {
                        display: false
                    },
                    ticks: {
                        color: '#A0A0A0'
                    }
                },
                y: {
                    grid: {
                        color: '#3A3F4A'
                    },
                    ticks: {
                        color: '#A0A0A0'
                    }
                }
            }
        }
    });
}

function loadTemplate(type) {
    let template = {};

    if (type === 'standard') {
        // 50/30/20 Rule
        const totalIncome = appData.monthlyIncome;
        template = {
            'Needs (50%)': Math.round(totalIncome * 0.5),
            'Wants (30%)': Math.round(totalIncome * 0.3),
            'Savings (20%)': Math.round(totalIncome * 0.2)
        };
    } else if (type === 'aggressive') {
        // Aggressive Savings
        const totalIncome = appData.monthlyIncome;
        template = {
            'Living Expenses': Math.round(totalIncome * 0.4),
            'Food': Math.round(totalIncome * 0.15),
            'Transport': Math.round(totalIncome * 0.1),
            'Savings': Math.round(totalIncome * 0.35)
        };
    } else if (type === 'student') {
        // Student Friendly
        const totalIncome = appData.monthlyIncome;
        template = {
            'Tuition': Math.round(totalIncome * 0.2),
            'Food': Math.round(totalIncome * 0.25),
            'Transport': Math.round(totalIncome * 0.15),
            'Entertainment': Math.round(totalIncome * 0.2),
            'Savings': Math.round(totalIncome * 0.2)
        };
    }

    if (Object.keys(template).length === 0 || appData.monthlyIncome === 0) {
        alert('Please set your monthly income first!');
        return;
    }

    appData.budgets = template;
    saveData();
    alert('✅ Budget template applied!');
    updateBudgetDisplay();
}

// Update current income display
function displayCurrentIncome() {
    const currentIncomeDiv = document.getElementById('currentIncome');
    if (currentIncomeDiv && appData.monthlyIncome > 0) {
        currentIncomeDiv.textContent = `Current Income: ${formatCurrency(appData.monthlyIncome)}`;
    }
}

// Initialize on page load
window.addEventListener('DOMContentLoaded', () => {
    updateBudgetDisplay();
    displayCurrentIncome();
});
