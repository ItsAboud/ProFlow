// ===== Habit Tracker Logic =====

let habits = [];

// Load habits from localStorage
function loadHabits() {
    const savedHabits = localStorage.getItem('habits');
    if (savedHabits) {
        habits = JSON.parse(savedHabits);
    }
    renderHabits();
}

// Save habits to localStorage
function saveHabits() {
    localStorage.setItem('habits', JSON.stringify(habits));
}

// Add new habit
function addHabit(name) {
    if (name.trim() === '') return;
    
    const newHabit = {
        id: Date.now(),
        name: name.trim(),
        days: {} // { "2024-01-15": true, "2024-01-16": true, ... }
    };
    
    habits.push(newHabit);
    saveHabits();
    renderHabits();
}

// Delete habit
function deleteHabit(id) {
    habits = habits.filter(h => h.id !== id);
    saveHabits();
    renderHabits();
}

// Toggle habit day
function toggleHabitDay(habitId, dateStr) {
    const habit = habits.find(h => h.id === habitId);
    if (!habit) return;
    
    if (habit.days[dateStr]) {
        delete habit.days[dateStr];
    } else {
        habit.days[dateStr] = true;
    }
    
    saveHabits();
    renderHabits();
}

// Get current month days
function getCurrentMonthDays() {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const firstDayOfWeek = firstDay.getDay(); // 0 = Sunday, 6 = Saturday
    
    // Adjust for RTL (Arabic week starts on Saturday)
    const adjustedFirstDay = (firstDayOfWeek + 1) % 7; // Convert to Saturday=0, Sunday=1, etc.
    
    const days = [];
    
    // Add empty cells for days before month starts
    for (let i = 0; i < adjustedFirstDay; i++) {
        days.push(null);
    }
    
    // Add actual days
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
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

// Get habit progress for current month
function getHabitProgress(habit) {
    const monthDays = getCurrentMonthDays();
    const completedDays = monthDays.filter(d => d && habit.days[d.dateStr]).length;
    const totalDays = monthDays.filter(d => d !== null).length;
    const today = new Date();
    const todayStr = formatDate(today);
    
    // Only count days up to today
    const daysUpToToday = monthDays.filter(d => {
        if (!d) return false;
        return d.date <= today;
    }).length;
    
    return {
        completed: completedDays,
        total: daysUpToToday,
        percentage: daysUpToToday > 0 ? Math.round((completedDays / daysUpToToday) * 100) : 0
    };
}

// Render habits
function renderHabits() {
    const habitsList = document.getElementById('habitsList');
    
    if (habits.length === 0) {
        habitsList.innerHTML = '<p style="text-align: center; color: var(--text-secondary); padding: 2rem;">لا توجد عادات لعرضها. أضف عادة جديدة للبدء!</p>';
        return;
    }
    
    const monthDays = getCurrentMonthDays();
    const dayLabels = ['سبت', 'أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة'];
    
    habitsList.innerHTML = habits.map(habit => {
        const progress = getHabitProgress(habit);
        
        return `
            <div class="habit-card">
                <div class="habit-header">
                    <h3 class="habit-name">${escapeHtml(habit.name)}</h3>
                    <div class="habit-stats">
                        <span class="habit-progress">${progress.completed}/${progress.total} يوم (${progress.percentage}%)</span>
                        <button class="habit-delete" onclick="deleteHabit(${habit.id})">حذف</button>
                    </div>
                </div>
                <div class="habit-day-label">${new Date().toLocaleDateString('ar-SA', { month: 'long', year: 'numeric' })}</div>
                <div class="habit-grid">
                    ${dayLabels.map(label => `<div class="habit-day-label" style="grid-column: span 1;">${label}</div>`).join('')}
                    ${monthDays.map((day, index) => {
                        if (day === null) {
                            return '<div class="habit-day" style="visibility: hidden;"></div>';
                        }
                        const isCompleted = habit.days[day.dateStr] || false;
                        const isToday = formatDate(new Date()) === day.dateStr;
                        return `
                            <div class="habit-day ${isCompleted ? 'completed' : ''} ${isToday ? 'today' : ''}" 
                                 onclick="toggleHabitDay(${habit.id}, '${day.dateStr}')"
                                 title="${day.dateStr}">
                                ${day.day}
                            </div>
                        `;
                    }).join('')}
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
document.getElementById('addHabitBtn').addEventListener('click', () => {
    const input = document.getElementById('habitInput');
    addHabit(input.value);
    input.value = '';
});

document.getElementById('habitInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const input = document.getElementById('habitInput');
        addHabit(input.value);
        input.value = '';
    }
});

// Make functions globally available
window.deleteHabit = deleteHabit;
window.toggleHabitDay = toggleHabitDay;

// Initialize
if (document.getElementById('habits')) {
    loadHabits();
}

