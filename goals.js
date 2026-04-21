// Goals Page Specific Functions

function updateGoalsDisplay() {
    const goalsContainer = document.getElementById('goalsList');

    if (appData.goals.length === 0) {
        goalsContainer.innerHTML = '<p style="color: #A0A0A0; text-align: center; padding: 40px;">No goals created yet. Start by creating your first goal above!</p>';
        updateGoalsStatistics();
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
                        <p style="color: #A0A0A0; font-size: 14px;">Target: ${formatCurrency(goal.targetAmount)}</p>
                    </div>
                    <button onclick="deleteGoal(${goal.id})" class="btn btn-danger" style="padding: 6px 12px; font-size: 12px;">Delete</button>
                </div>

                <div class="progress-bar" style="margin: 15px 0;">
                    <div class="progress-fill" style="width: ${Math.min(progress, 100)}%;"></div>
                </div>

                <div class="goal-meta">
                    <span>Saved: ${formatCurrency(goal.savedAmount)} (${progress.toFixed(1)}%)</span>
                    <span>Deadline: ${formatDate(goal.deadline)}</span>
                </div>
                <div style="color: #F4A261; font-size: 12px; margin-top: 8px;">
                    Save ${formatCurrency(monthlyNeeded)} monthly | ${daysLeft} days remaining
                </div>
                
                <input type="number" placeholder="Amount to save (₹)" min="0" step="0.01" style="width: 100%; margin-top: 10px; padding: 8px; background: var(--bg-secondary); border: 1px solid var(--border-color); color: var(--text-primary); border-radius: 4px;" id="goalAmount_${goal.id}">
                <button onclick="addSavingsToGoal(${goal.id})" class="btn btn-primary" style="width: 100%; margin-top: 8px;">Add Savings</button>
            </div>
        `;
    }).join('');

    updateGoalsStatistics();
}

function updateGoalsStatistics() {
    const activeGoals = appData.goals.filter(g => g.savedAmount < g.targetAmount);
    const totalTarget = appData.goals.reduce((sum, g) => sum + g.targetAmount, 0);
    const totalSaved = appData.goals.reduce((sum, g) => sum + g.savedAmount, 0);
    const overallProgress = totalTarget > 0 ? (totalSaved / totalTarget) * 100 : 0;

    document.getElementById('activeGoalsCount').textContent = activeGoals.length;
    document.getElementById('totalGoalAmount').textContent = formatCurrency(totalTarget);
    document.getElementById('totalSavedAmount').textContent = formatCurrency(totalSaved);
    document.getElementById('overallProgress').textContent = overallProgress.toFixed(1) + '%';
}

// Initialize on page load
window.addEventListener('DOMContentLoaded', () => {
    updateGoalsDisplay();
});
