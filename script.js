// Data Storage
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
    updateDashboard();
    generateAIInsights();
}

// Initialize charts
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
                    borderColor: var(--bg-secondary),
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
        
        const totalExpenses = appData.expenses.reduce((sum, exp) => sum + exp.amount, 0);

        incomeExpenseChart = new Chart(incomeExpenseCtx, {
            type: 'bar',
            data: {
                labels: ['Monthly Income', 'Total Expenses', 'Savings'],
                datasets: [{
                    label: 'Amount (₹)',
                    data: [
                        appData.monthlyIncome,
                        totalExpenses,
                        appData.monthlyIncome - totalExpenses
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

// Update Dashboard
function updateDashboard() {
    const totalExpenses = appData.expenses.reduce((sum, exp) => sum + exp.amount, 0);
    const savings = appData.monthlyIncome - totalExpenses;
    const savingsRate = appData.monthlyIncome > 0 ? ((savings / appData.monthlyIncome) * 100).toFixed(1) : 0;

    document.getElementById('totalBalance').textContent = `₹${Math.max(0, savings).toLocaleString('en-IN', {maximumFractionDigits: 0})}`;
    document.getElementById('totalIncome').textContent = `₹${appData.monthlyIncome.toLocaleString('en-IN', {maximumFractionDigits: 0})}`;
    document.getElementById('totalExpenses').textContent = `₹${totalExpenses.toLocaleString('en-IN', {maximumFractionDigits: 0})}`;
    document.getElementById('savingsRate').textContent = `${savingsRate}%`;

    updateExpensesList();
    updateBudgetDisplay();
    updateGoalsDisplay();
    initCharts();
}

// Tab Switching
function switchTab(tabName) {
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('active');
    });

    document.getElementById(tabName).classList.add('active');
    event.target.closest('.nav-btn').classList.add('active');

    if (tabName === 'ai-insights') {
        generateAIInsights();
    }
}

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

    alert('Expense added successfully!');
}

// Update Expenses List
function updateExpensesList() {
    const tbody = document.getElementById('expensesList');
    
    if (appData.expenses.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="empty-state">No expenses added yet</td></tr>';
        return;
    }

    const sorted = [...appData.expenses].sort((a, b) => new Date(b.date) - new Date(a.date));

    tbody.innerHTML = sorted.map(expense => `
        <tr>
            <td>${new Date(expense.date).toLocaleDateString('en-IN')}</td>
            <td>${expense.name}</td>
            <td><span style="background: #3A3F4A; padding: 4px 8px; border-radius: 4px; font-size: 12px;">${expense.category}</span></td>
            <td>₹${expense.amount.toLocaleString('en-IN', {maximumFractionDigits: 2})}</td>
            <td><button onclick="deleteExpense(${expense.id})" class="btn btn-danger" style="padding: 6px 12px; font-size: 12px;">Delete</button></td>
        </tr>
    `).join('');
}

// Delete Expense
function deleteExpense(id) {
    if (confirm('Are you sure you want to delete this expense?')) {
        appData.expenses = appData.expenses.filter(exp => exp.id !== id);
        saveData();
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
    alert('Monthly income set successfully!');
    document.getElementById('monthlyIncome').value = '';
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

    alert('Budget category added successfully!');
}

// Update Budget Display
function updateBudgetDisplay() {
    const budgetList = document.getElementById('budgetList');
    
    if (Object.keys(appData.budgets).length === 0) {
        budgetList.innerHTML = '<p style="color: #A0A0A0;">No budget categories yet. Add one to get started!</p>';
        return;
    }

    budgetList.innerHTML = Object.entries(appData.budgets).map(([category, budgetAmount]) => {
        const spent = appData.expenses
            .filter(exp => exp.category === category)
            .reduce((sum, exp) => sum + exp.amount, 0);
        
        const percentage = (spent / budgetAmount) * 100;
        const remaining = budgetAmount - spent;
        const statusColor = percentage > 100 ? '#E76F51' : percentage > 80 ? '#F4A261' : '#2A9D8F';

        return `
            <div class="budget-item">
                <div class="budget-info">
                    <h4>${category}</h4>
                    <p>Spent: ₹${spent.toLocaleString('en-IN', {maximumFractionDigits: 2})} / ₹${budgetAmount.toLocaleString('en-IN', {maximumFractionDigits: 2})}</p>
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${Math.min(percentage, 100)}%; background: ${statusColor};"></div>
                    </div>
                    <p style="font-size: 12px; color: ${remaining < 0 ? '#E76F51' : '#2A9D8F'};">
                        ${remaining >= 0 ? `Remaining: ₹${remaining.toLocaleString('en-IN', {maximumFractionDigits: 2})}` : `Overspent: ₹${Math.abs(remaining).toLocaleString('en-IN', {maximumFractionDigits: 2})}`}
                    </p>
                </div>
                <div class="budget-actions">
                    <button onclick="deleteBudgetCategory('${category}')" class="btn btn-danger">Delete</button>
                </div>
            </div>
        `;
    }).join('');
}

// Delete Budget Category
function deleteBudgetCategory(category) {
    if (confirm(`Delete budget for ${category}?`)) {
        delete appData.budgets[category];
        saveData();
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

    alert('Goal created successfully!');
}

// Update Goals Display
function updateGoalsDisplay() {
    const goalsContainer = document.getElementById('goalsList');

    if (appData.goals.length === 0) {
        goalsContainer.innerHTML = '<p style="color: #A0A0A0; grid-column: 1/-1;">No goals set yet. Create one to start saving!</p>';
        return;
    }

    goalsContainer.innerHTML = appData.goals.map(goal => {
        const progress = (goal.savedAmount / goal.targetAmount) * 100;
        const daysLeft = Math.ceil((new Date(goal.deadline) - new Date()) / (1000 * 60 * 60 * 24));
        const monthsLeft = Math.ceil(daysLeft / 30);
        const monthlyNeeded = monthsLeft > 0 ? ((goal.targetAmount - goal.savedAmount) / monthsLeft).toFixed(2) : 0;

        return `
            <div class="goal-item">
                <div style="display: flex; justify-content: space-between; align-items: start;">
                    <div>
                        <h4>${goal.name}</h4>
                        <p style="color: #A0A0A0; font-size: 14px;">Target: ₹${goal.targetAmount.toLocaleString('en-IN', {maximumFractionDigits: 2})}</p>
                    </div>
                    <button onclick="deleteGoal(${goal.id})" class="btn btn-danger" style="padding: 6px 12px; font-size: 12px;">Delete</button>
                </div>

                <div class="progress-bar" style="margin: 15px 0;">
                    <div class="progress-fill" style="width: ${Math.min(progress, 100)}%;"></div>
                </div>

                <div class="goal-meta">
                    <span>Saved: ₹${goal.savedAmount.toLocaleString('en-IN', {maximumFractionDigits: 2})} (${progress.toFixed(1)}%)</span>
                    <span>Deadline: ${new Date(goal.deadline).toLocaleDateString('en-IN')}</span>
                </div>
                <div style="color: #F4A261; font-size: 12px; margin-top: 8px;">
                    Save ₹${monthlyNeeded} monthly | ${daysLeft} days remaining
                </div>
                
                <input type="number" placeholder="Amount to save (₹)" min="0" step="0.01" style="width: 100%; margin-top: 10px; padding: 8px; background: var(--bg-secondary); border: 1px solid var(--border-color); color: var(--text-primary); border-radius: 4px;" id="goalAmount_${goal.id}">
                <button onclick="addSavingsToGoal(${goal.id})" class="btn btn-primary" style="width: 100%; margin-top: 8px;">Add Savings</button>
            </div>
        `;
    }).join('');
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
        goal.savedAmount += amount;
        if (goal.savedAmount >= goal.targetAmount) {
            alert(`🎉 Congratulations! You've reached your goal: ${goal.name}`);
        }
        saveData();
    }
}

// Delete Goal
function deleteGoal(id) {
    if (confirm('Are you sure you want to delete this goal?')) {
        appData.goals = appData.goals.filter(goal => goal.id !== id);
        saveData();
    }
}

// AI Insights Engine
function generateAIInsights() {
    const totalExpenses = appData.expenses.reduce((sum, exp) => sum + exp.amount, 0);
    const savings = appData.monthlyIncome - totalExpenses;
    const savingsRate = appData.monthlyIncome > 0 ? (savings / appData.monthlyIncome) * 100 : 0;

    // Get top spending categories
    const categories = {};
    appData.expenses.forEach(expense => {
        categories[expense.category] = (categories[expense.category] || 0) + expense.amount;
    });

    const sortedCategories = Object.entries(categories)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 3);

    // Generate AI Recommendations
    generateRecommendations(categories, savingsRate, totalExpenses);

    // Generate Spending Analysis
    generateSpendingAnalysis(sortedCategories, totalExpenses);

    // Generate Savings Tips
    generateSavingsTips(categories, savingsRate);

    // Generate Budget Alerts
    generateBudgetAlerts();
}

function generateRecommendations(categories, savingsRate, totalExpenses) {
    const recommendations = [];

    // Recommendation 1: Savings Rate
    if (savingsRate < 20) {
        recommendations.push("💡 Your savings rate is below 20%. Try to increase savings to build financial security.");
    } else if (savingsRate >= 20 && savingsRate < 30) {
        recommendations.push("👍 Good savings rate! Keep up the effort and aim for 30%+ savings.");
    } else {
        recommendations.push("🌟 Excellent savings rate! You're building wealth effectively.");
    }

    // Recommendation 2: Top Spending Category
    if (Object.keys(categories).length > 0) {
        const [topCategory, topAmount] = Object.entries(categories)[0];
        recommendations.push(`📊 Your highest spending is on ${topCategory} (₹${topAmount.toFixed(0)}). Consider if this can be reduced.`);
    }

    // Recommendation 3: Budget Status
    let overspentCount = 0;
    for (const [category, budget] of Object.entries(appData.budgets)) {
        const spent = categories[category] || 0;
        if (spent > budget) {
            overspentCount++;
        }
    }

    if (overspentCount > 0) {
        recommendations.push(`⚠️ You've exceeded budget in ${overspentCount} category(ies). Review and adjust spending.`);
    } else if (Object.keys(appData.budgets).length > 0) {
        recommendations.push("✅ Great! You're within budget limits for all categories.");
    }

    // Recommendation 4: Monthly Income vs Expenses
    if (totalExpenses > appData.monthlyIncome && appData.monthlyIncome > 0) {
        recommendations.push("⛔ Alert! Your expenses exceed your income. This is unsustainable.");
    }

    // Recommendation 5: Goal Progress
    const activeGoals = appData.goals.filter(g => g.savedAmount < g.targetAmount);
    if (activeGoals.length > 0) {
        const totalNeeded = activeGoals.reduce((sum, g) => sum + (g.targetAmount - g.savedAmount), 0);
        recommendations.push(`🎯 You have ${activeGoals.length} active goal(s). Try to save at least ₹${(totalNeeded / 12).toFixed(0)} monthly towards them.`);
    }

    const recDiv = document.getElementById('aiRecommendations');
    recDiv.innerHTML = `
        <h3><i class="fas fa-robot"></i> AI Recommendations</h3>
        <ul class="insight-list">
            ${recommendations.map(rec => `<li class="insight-item">${rec}</li>`).join('')}
        </ul>
    `;
}

function generateSpendingAnalysis(sortedCategories, totalExpenses) {
    const analysisDiv = document.getElementById('spendingAnalysis');
    
    let analysis = '<h3><i class="fas fa-chart-bar"></i> Spending Analysis</h3><ul class="insight-list">';

    if (sortedCategories.length === 0) {
        analysis += '<li class="insight-item">No spending data yet. Add expenses to see analysis.</li>';
    } else {
        analysis += `<li class="insight-item">📈 Total Monthly Spending: ₹${totalExpenses.toFixed(0)}</li>`;
        
        sortedCategories.forEach(([category, amount], index) => {
            const percentage = ((amount / totalExpenses) * 100).toFixed(1);
            const emoji = index === 0 ? '🥇' : index === 1 ? '🥈' : '🥉';
            analysis += `<li class="insight-item">${emoji} ${category}: ₹${amount.toFixed(0)} (${percentage}%)</li>`;
        });

        if (sortedCategories.length > 3) {
            const others = appData.expenses.reduce((sum, exp) => {
                const found = sortedCategories.find(([cat]) => cat === exp.category);
                return found ? sum : sum + exp.amount;
            }, 0);
            const othersPercentage = ((others / totalExpenses) * 100).toFixed(1);
            analysis += `<li class="insight-item">Other Categories: ₹${others.toFixed(0)} (${othersPercentage}%)</li>`;
        }
    }

    analysis += '</ul>';
    analysisDiv.innerHTML = analysis;
}

function generateSavingsTips(categories, savingsRate) {
    const tips = [];

    // Tip 1: Transportation
    if ((categories['Transport'] || 0) > appData.monthlyIncome * 0.15) {
        tips.push("🚗 Consider carpooling or using public transport to reduce transportation costs.");
    }

    // Tip 2: Food & Dining
    if ((categories['Food'] || 0) > appData.monthlyIncome * 0.20) {
        tips.push("🍕 Try meal planning and cooking at home instead of eating out frequently.");
    }

    // Tip 3: Entertainment
    if ((categories['Entertainment'] || 0) > appData.monthlyIncome * 0.10) {
        tips.push("🎬 Limit entertainment spending. Look for free events or use student discounts.");
    }

    // Tip 4: Shopping
    if ((categories['Shopping'] || 0) > appData.monthlyIncome * 0.10) {
        tips.push("🛍️ Set a budget for shopping and avoid impulse purchases. Make a list before buying.");
    }

    // Tip 5: Books & Education
    if ((categories['Books'] || 0) > appData.monthlyIncome * 0.15) {
        tips.push("📚 Use library resources, e-books, or second-hand books to save on education costs.");
    }

    // Tip 6: General savings tip
    if (savingsRate < 20) {
        tips.push("💰 Use the 50/30/20 rule: 50% needs, 30% wants, 20% savings.");
    } else {
        tips.push("🌟 Great job! Consider automating your savings with monthly transfers.");
    }

    // Tip 7: Emergency Fund
    tips.push("🏦 Build an emergency fund of 3-6 months of expenses for unexpected situations.");

    // Tip 8: Student Benefits
    tips.push("🎓 Don't forget: Use student discounts, free trials, and cashback apps!");

    const tipsDiv = document.getElementById('savingsTips');
    tipsDiv.innerHTML = `
        <h3><i class="fas fa-piggy-bank"></i> Smart Savings Tips</h3>
        <ul class="insight-list">
            ${tips.slice(0, 5).map(tip => `<li class="insight-item">${tip}</li>`).join('')}
        </ul>
    `;
}

function generateBudgetAlerts() {
    const alerts = [];
    const categories = {};
    
    appData.expenses.forEach(expense => {
        categories[expense.category] = (categories[expense.category] || 0) + expense.amount;
    });

    for (const [category, budget] of Object.entries(appData.budgets)) {
        const spent = categories[category] || 0;
        const percentage = (spent / budget) * 100;

        if (percentage >= 100) {
            alerts.push(`🔴 OVER BUDGET: ${category} - Spent ₹${spent.toFixed(0)} of ₹${budget}`);
        } else if (percentage >= 80) {
            alerts.push(`🟠 WARNING: ${category} - At ${percentage.toFixed(0)}% of budget (₹${spent.toFixed(0)} of ₹${budget})`);
        } else if (percentage >= 60) {
            alerts.push(`🟡 NOTICE: ${category} - At ${percentage.toFixed(0)}% of budget`);
        }
    }

    if (alerts.length === 0 && Object.keys(appData.budgets).length > 0) {
        alerts.push("✅ All budgets are under control!");
    }

    if (Object.keys(appData.budgets).length === 0) {
        alerts.push("ℹ️ Set up budget categories to get alerts.");
    }

    const alertsDiv = document.getElementById('warningAlerts');
    alertsDiv.innerHTML = `
        <h3><i class="fas fa-exclamation-triangle"></i> Budget Alerts</h3>
        <ul class="insight-list">
            ${alerts.map(alert => `<li class="insight-item">${alert}</li>`).join('')}
        </ul>
    `;
}

// Initialize on page load
window.addEventListener('DOMContentLoaded', () => {
    loadData();
    updateDashboard();
    
    // Set today's date as default for expense date
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('expenseDate').value = today;
    document.getElementById('goalDeadline').valueAsDate = new Date();
});

// Auto-save every 30 seconds
setInterval(saveData, 30000);
