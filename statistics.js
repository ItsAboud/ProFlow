// ===== Statistics Dashboard Logic =====

// Load and calculate statistics
function loadStatistics() {
    // Load todos
    const todos = JSON.parse(localStorage.getItem('todos') || '[]');
    const todosTotal = todos.length;
    const todosCompleted = todos.filter(t => t.completed).length;
    const todosActive = todos.filter(t => !t.completed).length;
    
    // Load habits
    const habits = JSON.parse(localStorage.getItem('habits') || '[]');
    const habitsTotal = habits.length;
    let habitsTotalProgress = 0;
    habits.forEach(habit => {
        const monthDays = getCurrentMonthDays();
        const completedDays = monthDays.filter(d => d && habit.days[d.dateStr]).length;
        const totalDays = monthDays.filter(d => d !== null).length;
        if (totalDays > 0) {
            habitsTotalProgress += (completedDays / totalDays) * 100;
        }
    });
    const habitsAvg = habitsTotal > 0 ? Math.round(habitsTotalProgress / habitsTotal) : 0;
    
    // Load goals
    const goals = JSON.parse(localStorage.getItem('goals') || '[]');
    const goalsTotal = goals.length;
    const goalsCompleted = goals.filter(g => g.completed).length;
    
    // Load timer sessions (stored separately)
    const timerSessions = parseInt(localStorage.getItem('timerSessions') || '0');
    const timerMinutes = parseInt(localStorage.getItem('timerMinutes') || '0');
    
    // Update statistics display
    updateStatDisplay('statTodosTotal', todosTotal);
    updateStatDisplay('statTodosCompleted', todosCompleted);
    updateStatDisplay('statTodosActive', todosActive);
    updateStatDisplay('statHabitsTotal', habitsTotal);
    updateStatDisplay('statHabitsAvg', habitsAvg + '%');
    updateStatDisplay('statGoalsTotal', goalsTotal);
    updateStatDisplay('statGoalsCompleted', goalsCompleted);
    updateStatDisplay('statTimerSessions', timerSessions);
    updateStatDisplay('statTimerMinutes', timerMinutes);
    
    // Render charts
    renderTodosChart(todos);
    renderHabitsChart(habits);
}

// Update stat display
function updateStatDisplay(id, value) {
    const element = document.getElementById(id);
    if (element) {
        element.textContent = value;
    }
}

// Get current month days (from habits.js logic)
function getCurrentMonthDays() {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const firstDayOfWeek = firstDay.getDay();
    
    const adjustedFirstDay = (firstDayOfWeek + 1) % 7;
    
    const days = [];
    
    for (let i = 0; i < adjustedFirstDay; i++) {
        days.push(null);
    }
    
    for (let day = 1; day <= daysInMonth; day++) {
        const date = new Date(year, month, day);
        const dateStr = formatDate(date);
        days.push({
            day: day,
            date: date,
            dateStr: dateStr
        });
    }
    
    return days;
}

// Format date as YYYY-MM-DD
function formatDate(date) {
    // Handle both Date objects and date strings
    const dateObj = date instanceof Date ? date : new Date(date);
    if (isNaN(dateObj.getTime())) {
        return '';
    }
    const year = dateObj.getFullYear();
    const month = String(dateObj.getMonth() + 1).padStart(2, '0');
    const day = String(dateObj.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

// Render todos chart (weekly completion)
function renderTodosChart(todos) {
    const chartContainer = document.getElementById('todosChart');
    if (!chartContainer) return;
    
    // Get last 7 days
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        last7Days.push(formatDate(date));
    }
    
    // Count completed todos per day
    const completedPerDay = last7Days.map(dateStr => {
        return todos.filter(todo => {
            if (!todo.completed) return false;
            const completedDate = new Date(todo.completedAt || todo.createdAt);
            return formatDate(completedDate) === dateStr;
        }).length;
    });
    
    const maxValue = Math.max(...completedPerDay, 1);
    
    chartContainer.innerHTML = `
        <div class="chart-bars">
            ${last7Days.map((dateStr, index) => {
                const date = new Date(dateStr);
                const dayName = date.toLocaleDateString('ar-SA', { weekday: 'short' });
                const height = (completedPerDay[index] / maxValue) * 100;
                return `
                    <div class="chart-bar-wrapper">
                        <div class="chart-bar" style="height: ${height}%"></div>
                        <div class="chart-bar-label">${dayName}</div>
                        <div class="chart-bar-value">${completedPerDay[index]}</div>
                    </div>
                `;
            }).join('')}
        </div>
    `;
}

// Render habits chart (monthly completion)
function renderHabitsChart(habits) {
    const chartContainer = document.getElementById('habitsChart');
    if (!chartContainer) return;
    
    if (habits.length === 0) {
        chartContainer.innerHTML = '<p style="text-align: center; color: var(--text-secondary);">لا توجد عادات</p>';
        return;
    }
    
    const monthDays = getCurrentMonthDays();
    const today = new Date();
    const todayStr = formatDate(today);
    
    const habitsData = habits.map(habit => {
        const completedDays = monthDays.filter(d => {
            if (!d) return false;
            if (d.dateStr > todayStr) return false;
            return habit.days[d.dateStr];
        }).length;
        
        const totalDays = monthDays.filter(d => {
            if (!d) return false;
            return d.dateStr <= todayStr;
        }).length;
        
        const percentage = totalDays > 0 ? Math.round((completedDays / totalDays) * 100) : 0;
        
        return {
            name: habit.name,
            percentage: percentage
        };
    });
    
    chartContainer.innerHTML = `
        <div class="chart-habits">
            ${habitsData.map(habit => `
                <div class="chart-habit-item">
                    <div class="chart-habit-name">${escapeHtml(habit.name)}</div>
                    <div class="chart-habit-bar">
                        <div class="chart-habit-fill" style="width: ${habit.percentage}%"></div>
                    </div>
                    <div class="chart-habit-percentage">${habit.percentage}%</div>
                </div>
            `).join('')}
        </div>
    `;
}

// Escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Initialize
if (document.getElementById('statistics')) {
    loadStatistics();
    
    // Reload when switching to statistics page
    const statisticsPage = document.getElementById('statistics');
    if (statisticsPage) {
        const observer = new MutationObserver(() => {
            if (statisticsPage.classList.contains('active')) {
                loadStatistics();
            }
        });
        observer.observe(statisticsPage, { attributes: true, attributeFilter: ['class'] });
    }
}

