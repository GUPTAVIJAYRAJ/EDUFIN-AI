// AI Insights Page Functions

function generateInsights() {
    generateAIRecommendations();
    generateSpendingAnalysis();
    generateSavingsTips();
    generateBudgetAlerts();
    generateCategoryInsights();
    generateGoalRecommendations();
}

function generateAIRecommendations() {
    const totals = calculateTotals();
    const recommendations = [];

    // Recommendation 1: Savings Rate
    if (totals.savingsRate < 20) {
        recommendations.push("💡 Your savings rate is below 20%. Try to increase savings to build financial security.");
    } else if (totals.savingsRate >= 20 && totals.savingsRate < 30) {
        recommendations.push("👍 Good savings rate! Keep up the effort and aim for 30%+ savings.");
    } else {
        recommendations.push("🌟 Excellent savings rate! You're building wealth effectively.");
    }

    // Recommendation 2: Top Spending
    const categories = {};
    totals.monthExpenses.forEach(exp => {
        categories[exp.category] = (categories[exp.category] || 0) + exp.amount;
    });

    if (Object.keys(categories).length > 0) {
        const [topCategory, topAmount] = Object.entries(categories).sort((a, b) => b[1] - a[1])[0];
        recommendations.push(`📊 Your highest spending is on ${topCategory} (${formatCurrency(topAmount)}). Consider if this can be reduced.`);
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

    // Recommendation 4: Income vs Expenses
    if (totals.totalExpenses > appData.monthlyIncome && appData.monthlyIncome > 0) {
        recommendations.push("⛔ Alert! Your expenses exceed your income. This is unsustainable.");
    }

    // Recommendation 5: Goal Progress
    const activeGoals = appData.goals.filter(g => g.savedAmount < g.targetAmount);
    if (activeGoals.length > 0) {
        const totalNeeded = activeGoals.reduce((sum, g) => sum + (g.targetAmount - g.savedAmount), 0);
        recommendations.push(`🎯 You have ${activeGoals.length} active goal(s). Try to save at least ${formatCurrency(totalNeeded / 12)} monthly towards them.`);
    }

    const recDiv = document.getElementById('aiRecommendations');
    recDiv.innerHTML = `
        <h3><i class="fas fa-robot"></i> AI Recommendations</h3>
        <ul class="insight-list">
            ${recommendations.map(rec => `<li class="insight-item">${rec}</li>`).join('')}
        </ul>
    `;
}

function generateSpendingAnalysis() {
    const categories = {};
    const totals = calculateTotals();
    
    totals.monthExpenses.forEach(exp => {
        categories[exp.category] = (categories[exp.category] || 0) + exp.amount;
    });

    const sortedCategories = Object.entries(categories)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 3);

    const analysisDiv = document.getElementById('spendingAnalysis');
    
    let analysis = '<h3><i class="fas fa-chart-bar"></i> Spending Analysis</h3><ul class="insight-list">';

    if (sortedCategories.length === 0) {
        analysis += '<li class="insight-item">No spending data yet. Add expenses to see analysis.</li>';
    } else {
        analysis += `<li class="insight-item">📈 Total Monthly Spending: ${formatCurrency(totals.totalExpenses)}</li>`;
        
        sortedCategories.forEach(([category, amount], index) => {
            const percentage = ((amount / totals.totalExpenses) * 100).toFixed(1);
            const emoji = index === 0 ? '🥇' : index === 1 ? '🥈' : '🥉';
            analysis += `<li class="insight-item">${emoji} ${category}: ${formatCurrency(amount)} (${percentage}%)</li>`;
        });
    }

    analysis += '</ul>';
    analysisDiv.innerHTML = analysis;
}

function generateSavingsTips() {
    const categories = {};
    const totals = calculateTotals();
    
    totals.monthExpenses.forEach(exp => {
        categories[exp.category] = (categories[exp.category] || 0) + exp.amount;
    });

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
    if (totals.savingsRate < 20) {
        tips.push("💰 Use the 50/30/20 rule: 50% needs, 30% wants, 20% savings.");
    } else {
        tips.push("🌟 Great job! Consider automating your savings with monthly transfers.");
    }

    // Default tips
    if (tips.length < 5) {
        tips.push("🏦 Build an emergency fund of 3-6 months of expenses for unexpected situations.");
        tips.push("🎓 Don't forget: Use student discounts, free trials, and cashback apps!");
    }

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
    
    appData.expenses.forEach(exp => {
        categories[exp.category] = (categories[exp.category] || 0) + exp.amount;
    });

    for (const [category, budget] of Object.entries(appData.budgets)) {
        const spent = categories[category] || 0;
        const percentage = (spent / budget) * 100;

        if (percentage >= 100) {
            alerts.push(`🔴 OVER BUDGET: ${category} - Spent ${formatCurrency(spent)} of ${formatCurrency(budget)}`);
        } else if (percentage >= 80) {
            alerts.push(`🟠 WARNING: ${category} - At ${percentage.toFixed(0)}% of budget (${formatCurrency(spent)} of ${formatCurrency(budget)})`);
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

function generateCategoryInsights() {
    const categories = {};
    appData.expenses.forEach(exp => {
        categories[exp.category] = (categories[exp.category] || 0) + exp.amount;
    });

    const categoriesDiv = document.getElementById('categoryInsights');
    
    if (Object.keys(categories).length === 0) {
        categoriesDiv.innerHTML = '<h3><i class="fas fa-list"></i> Category Deep Dive</h3><p class="loading">No category data yet.</p>';
        return;
    }

    const insights = Object.entries(categories)
        .sort(([, a], [, b]) => b - a)
        .map(([cat, amount]) => `<li class="insight-item">📌 ${cat}: ${formatCurrency(amount)}</li>`)
        .join('');

    categoriesDiv.innerHTML = `
        <h3><i class="fas fa-list"></i> Category Deep Dive</h3>
        <ul class="insight-list">
            ${insights}
        </ul>
    `;
}

function generateGoalRecommendations() {
    const goalsDiv = document.getElementById('goalRecommendations');
    
    if (appData.goals.length === 0) {
        goalsDiv.innerHTML = '<h3><i class="fas fa-target"></i> Goal Recommendations</h3><p class="loading">No goals set. Create some to track progress!</p>';
        return;
    }

    const recommendations = appData.goals.map(goal => {
        const daysLeft = Math.ceil((new Date(goal.deadline) - new Date()) / (1000 * 60 * 60 * 24));
        const monthsLeft = Math.max(1, Math.ceil(daysLeft / 30));
        const monthlyNeeded = ((goal.targetAmount - goal.savedAmount) / monthsLeft).toFixed(0);
        const progress = ((goal.savedAmount / goal.targetAmount) * 100).toFixed(0);

        return `<li class="insight-item">🎯 ${goal.name}: ${progress}% complete | Need ${formatCurrency(monthlyNeeded)}/month</li>`;
    }).join('');

    goalsDiv.innerHTML = `
        <h3><i class="fas fa-target"></i> Goal Recommendations</h3>
        <ul class="insight-list">
            ${recommendations}
        </ul>
    `;
}

function exportReport() {
    const totals = calculateTotals();
    const report = `EDUFIN AI - Financial Report
================================
Date: ${new Date().toLocaleDateString('en-IN')}

SUMMARY
-------
Monthly Income: ${formatCurrency(appData.monthlyIncome)}
Total Expenses: ${formatCurrency(totals.totalExpenses)}
Savings: ${formatCurrency(totals.savings)}
Savings Rate: ${totals.savingsRate.toFixed(1)}%

GOALS
-----
Active Goals: ${appData.goals.filter(g => g.savedAmount < g.targetAmount).length}
Total Saved: ${formatCurrency(appData.goals.reduce((sum, g) => sum + g.savedAmount, 0))}

Budgets: ${Object.keys(appData.budgets).length} categories`;

    alert('Report generated:\n\n' + report);
    
    // Download as text file
    const element = document.createElement('a');
    element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(report));
    element.setAttribute('download', 'edufin-report.txt');
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
}

// Initialize on page load
window.addEventListener('DOMContentLoaded', () => {
    generateInsights();
});
