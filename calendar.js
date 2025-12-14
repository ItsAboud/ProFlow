// ===== Calendar Logic =====

let currentCalendarDate = new Date();
let calendarTodos = [];
let calendarHabits = [];

// Load data
function loadCalendarData() {
    const savedTodos = localStorage.getItem('todos');
    if (savedTodos) {
        calendarTodos = JSON.parse(savedTodos);
    }
    
    const savedHabits = localStorage.getItem('habits');
    if (savedHabits) {
        calendarHabits = JSON.parse(savedHabits);
    }
    
    renderCalendar();
}

// Get month name in Arabic (Gregorian calendar)
function getMonthName(date) {
    const months = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
    return `${months[date.getMonth()]} ${date.getFullYear()}`;
}

// Get days in month
function getDaysInMonth(date) {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const firstDayOfWeek = firstDay.getDay();
    
    // Gregorian calendar: week starts on Sunday (0 = Sunday, 6 = Saturday)
    // For RTL display, we'll show Sunday first but adjust for Arabic layout
    const adjustedFirstDay = firstDayOfWeek;
    
    const days = [];
    
    // Add empty cells for days before month starts
    for (let i = 0; i < adjustedFirstDay; i++) {
        days.push(null);
    }
    
    // Add actual days
    for (let day = 1; day <= daysInMonth; day++) {
        const dateObj = new Date(year, month, day);
        const dateStr = formatDate(dateObj);
        days.push({
            day: day,
            date: dateObj,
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

// Get todos for a specific date
function getTodosForDate(dateStr) {
    return calendarTodos.filter(todo => {
        if (!todo.dueDate) return false;
        return formatDate(new Date(todo.dueDate)) === dateStr;
    });
}

// Get habits for a specific date
function getHabitsForDate(dateStr) {
    return calendarHabits.filter(habit => habit.days[dateStr]);
}

// Get day name in Arabic
function getDayName(date) {
    const dayNames = ['أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'];
    return dayNames[date.getDay()];
}

// Render calendar
function renderCalendar() {
    const calendarGrid = document.getElementById('calendarGrid');
    const calendarMonthYear = document.getElementById('calendarMonthYear');
    
    if (!calendarGrid || !calendarMonthYear) return;
    
    calendarMonthYear.textContent = getMonthName(currentCalendarDate);
    
    const days = getDaysInMonth(currentCalendarDate);
    const dayLabels = ['سبت', 'أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة'];
    const today = formatDate(new Date());
    
    let html = '';
    
    // Add day labels
    dayLabels.forEach(label => {
        html += `<div class="calendar-day-label">${label}</div>`;
    });
    
    // Add days
    days.forEach(day => {
        if (day === null) {
            html += '<div class="calendar-day empty"></div>';
        } else {
            const todosForDay = getTodosForDate(day.dateStr);
            const habitsForDay = getHabitsForDate(day.dateStr);
            const isToday = day.dateStr === today;
            
            const dayName = getDayName(day.date);
            html += `
                <div class="calendar-day ${isToday ? 'today' : ''}">
                    <div class="calendar-day-name">${dayName}</div>
                    <div class="calendar-day-content">
                        <div class="calendar-day-number">${day.day}</div>
                        <div class="calendar-day-events">
                            ${todosForDay.length > 0 ? `<span class="calendar-event calendar-todo">${todosForDay.length} 📋</span>` : ''}
                            ${habitsForDay.length > 0 ? `<span class="calendar-event calendar-habit">${habitsForDay.length} ✓</span>` : ''}
                        </div>
                    </div>
                </div>
            `;
        }
    });
    
    calendarGrid.innerHTML = html;
}

// Navigate to previous month
function prevMonth() {
    currentCalendarDate.setMonth(currentCalendarDate.getMonth() - 1);
    loadCalendarData();
}

// Navigate to next month
function nextMonth() {
    currentCalendarDate.setMonth(currentCalendarDate.getMonth() + 1);
    loadCalendarData();
}

// Navigate to today
function goToToday() {
    currentCalendarDate = new Date();
    loadCalendarData();
}

// Event Listeners
if (document.getElementById('prevMonth')) {
    document.getElementById('prevMonth').addEventListener('click', prevMonth);
}

if (document.getElementById('nextMonth')) {
    document.getElementById('nextMonth').addEventListener('click', nextMonth);
}

// Make function globally available
window.loadCalendarData = loadCalendarData;

// Initialize
if (document.getElementById('calendar')) {
    loadCalendarData();
    
    // Reload when switching to calendar page
    const calendarPage = document.getElementById('calendar');
    if (calendarPage) {
        const observer = new MutationObserver(() => {
            if (calendarPage.classList.contains('active')) {
                loadCalendarData();
            }
        });
        observer.observe(calendarPage, { attributes: true, attributeFilter: ['class'] });
    }
}

