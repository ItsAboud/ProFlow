// ===== Goals Logic =====

let goals = [];

// Load goals from localStorage
function loadGoals() {
    const savedGoals = localStorage.getItem('goals');
    if (savedGoals) {
        goals = JSON.parse(savedGoals);
    }
    renderGoals();
}

// Save goals to localStorage
function saveGoals() {
    localStorage.setItem('goals', JSON.stringify(goals));
}

// Add new goal
function addGoal(name, description, target, current) {
    if (name.trim() === '' || !target || target <= 0) return;
    
    const newGoal = {
        id: Date.now(),
        name: name.trim(),
        description: description.trim() || '',
        target: parseFloat(target),
        current: parseFloat(current) || 0,
        createdAt: new Date().toISOString(),
        completed: false
    };
    
    goals.push(newGoal);
    saveGoals();
    renderGoals();
}

// Update goal progress
function updateGoalProgress(id, newCurrent) {
    const goal = goals.find(g => g.id === id);
    if (!goal) return;
    
    const newValue = parseFloat(newCurrent);
    if (isNaN(newValue) || newValue < 0) return;
    
    goal.current = Math.min(newValue, goal.target);
    if (goal.current >= goal.target) {
        goal.completed = true;
        goal.current = goal.target;
    } else {
        goal.completed = false;
    }
    saveGoals();
    renderGoals();
}

// Delete goal
function deleteGoal(id) {
    goals = goals.filter(g => g.id !== id);
    saveGoals();
    renderGoals();
}

// Get goal progress percentage
function getGoalProgress(goal) {
    const percentage = Math.min((goal.current / goal.target) * 100, 100);
    return Math.round(percentage);
}

// Render goals
function renderGoals() {
    const goalsList = document.getElementById('goalsList');
    
    if (goals.length === 0) {
        goalsList.innerHTML = '<p style="text-align: center; color: var(--text-secondary); padding: 2rem;">لا توجد أهداف. أضف هدفًا للبدء!</p>';
        return;
    }
    
    goalsList.innerHTML = goals.map(goal => {
        const progress = getGoalProgress(goal);
        
        return `
            <div class="goal-card ${goal.completed ? 'completed' : ''}">
                <div class="goal-header">
                    <h3 class="goal-name">${escapeHtml(goal.name)}</h3>
                    <button class="goal-delete" onclick="deleteGoal(${goal.id})">حذف</button>
                </div>
                ${goal.description ? `<p class="goal-description">${escapeHtml(goal.description)}</p>` : ''}
                <div class="goal-progress-section">
                    <div class="goal-progress-bar">
                        <div class="goal-progress-fill" style="width: ${progress}%"></div>
                    </div>
                    <div class="goal-progress-text">
                        <span>${goal.current} / ${goal.target}</span>
                        <span class="goal-percentage">${progress}%</span>
                    </div>
                </div>
                <div class="goal-actions">
                    <input type="number" 
                           class="goal-update-input" 
                           id="goalUpdateInput${goal.id}"
                           placeholder="القيمة الجديدة..." 
                           min="0" 
                           max="${goal.target}" />
                    <button class="goal-update-btn" onclick="updateGoalProgressFromInput(${goal.id})">تحديث</button>
                </div>
            </div>
        `;
    }).join('');
}

// Escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Event Listeners
if (document.getElementById('addGoalBtn')) {
    document.getElementById('addGoalBtn').addEventListener('click', () => {
        const name = document.getElementById('goalName').value;
        const description = document.getElementById('goalDescription').value;
        const target = document.getElementById('goalTarget').value;
        const current = document.getElementById('goalCurrent').value;
        addGoal(name, description, target, current);
        document.getElementById('goalName').value = '';
        document.getElementById('goalDescription').value = '';
        document.getElementById('goalTarget').value = '';
        document.getElementById('goalCurrent').value = '0';
    });
}

// Update goal progress from input
function updateGoalProgressFromInput(id) {
    const input = document.getElementById(`goalUpdateInput${id}`);
    if (input && input.value !== '') {
        updateGoalProgress(id, input.value);
        input.value = '';
    }
}

// Make functions globally available
window.deleteGoal = deleteGoal;
window.updateGoalProgress = updateGoalProgress;
window.updateGoalProgressFromInput = updateGoalProgressFromInput;

// Initialize
if (document.getElementById('goals')) {
    loadGoals();
}

