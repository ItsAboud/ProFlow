// ===== Reminders Logic =====

let reminders = [];
let reminderCheckInterval = null;

// Load reminders from localStorage
function loadReminders() {
    const savedReminders = localStorage.getItem('reminders');
    if (savedReminders) {
        reminders = JSON.parse(savedReminders);
    }
    renderReminders();
    startReminderCheck();
}

// Save reminders to localStorage
function saveReminders() {
    localStorage.setItem('reminders', JSON.stringify(reminders));
}

// Add new reminder
function addReminder(title, description, dateTime, repeat) {
    if (title.trim() === '' || !dateTime) return;
    
    const newReminder = {
        id: Date.now(),
        title: title.trim(),
        description: description.trim() || '',
        dateTime: dateTime,
        repeat: repeat || false,
        completed: false,
        createdAt: new Date().toISOString()
    };
    
    reminders.push(newReminder);
    saveReminders();
    renderReminders();
}

// Delete reminder
function deleteReminder(id) {
    reminders = reminders.filter(r => r.id !== id);
    saveReminders();
    renderReminders();
}

// Toggle reminder completion
function toggleReminder(id) {
    const reminder = reminders.find(r => r.id === id);
    if (reminder) {
        reminder.completed = !reminder.completed;
        saveReminders();
        renderReminders();
    }
}

// Check for due reminders
function checkReminders() {
    const now = new Date();
    
    reminders.forEach(reminder => {
        if (reminder.completed) return;
        
        const reminderDate = new Date(reminder.dateTime);
        const timeDiff = reminderDate.getTime() - now.getTime();
        
        // Show notification 1 minute before or at the time
        if (timeDiff <= 60000 && timeDiff >= -60000) {
            showReminderNotification(reminder);
            
            // If repeat is enabled, update to next day
            if (reminder.repeat) {
                reminderDate.setDate(reminderDate.getDate() + 1);
                reminder.dateTime = reminderDate.toISOString().slice(0, 16);
                saveReminders();
            } else {
                reminder.completed = true;
                saveReminders();
            }
        }
    });
    
    renderReminders();
}

// Show reminder notification
function showReminderNotification(reminder) {
    if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(reminder.title, {
            body: reminder.description || 'تذكير',
            icon: '⚡',
            tag: `reminder-${reminder.id}`
        });
    } else if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission().then(permission => {
            if (permission === 'granted') {
                new Notification(reminder.title, {
                    body: reminder.description || 'تذكير',
                    icon: '⚡',
                    tag: `reminder-${reminder.id}`
                });
            }
        });
    }
}

// Start reminder check interval
function startReminderCheck() {
    if (reminderCheckInterval) {
        clearInterval(reminderCheckInterval);
    }
    
    reminderCheckInterval = setInterval(() => {
        checkReminders();
    }, 60000); // Check every minute
}

// Render reminders
function renderReminders() {
    const remindersList = document.getElementById('remindersList');
    
    if (reminders.length === 0) {
        remindersList.innerHTML = '<p style="text-align: center; color: var(--text-secondary); padding: 2rem;">لا توجد تذكيرات. أضف تذكيرًا للبدء!</p>';
        return;
    }
    
    // Sort by date
    const sortedReminders = [...reminders].sort((a, b) => {
        return new Date(a.dateTime) - new Date(b.dateTime);
    });
    
    remindersList.innerHTML = sortedReminders.map(reminder => {
        const reminderDate = new Date(reminder.dateTime);
        const formattedDate = reminderDate.toLocaleDateString('ar-SA', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
        
        const isPast = reminderDate < new Date();
        
        return `
            <div class="reminder-card ${reminder.completed ? 'completed' : ''} ${isPast && !reminder.completed ? 'past' : ''}">
                <div class="reminder-header">
                    <input type="checkbox" 
                           class="reminder-checkbox" 
                           ${reminder.completed ? 'checked' : ''} 
                           onchange="toggleReminder(${reminder.id})" />
                    <h3 class="reminder-title">${escapeHtml(reminder.title)}</h3>
                    <button class="reminder-delete" onclick="deleteReminder(${reminder.id})">حذف</button>
                </div>
                ${reminder.description ? `<p class="reminder-description">${escapeHtml(reminder.description)}</p>` : ''}
                <div class="reminder-meta">
                    <span class="reminder-date">📅 ${formattedDate}</span>
                    ${reminder.repeat ? '<span class="reminder-repeat">🔄 متكرر يوميًا</span>' : ''}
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

// Request notification permission
if ('Notification' in window && Notification.permission === 'default') {
    // Request permission when user adds a reminder
    if (document.getElementById('addReminderBtn')) {
        document.getElementById('addReminderBtn').addEventListener('click', () => {
            if (Notification.permission === 'default') {
                Notification.requestPermission();
            }
        });
    }
}

// Event Listeners
if (document.getElementById('addReminderBtn')) {
    document.getElementById('addReminderBtn').addEventListener('click', () => {
        const title = document.getElementById('reminderTitle').value;
        const description = document.getElementById('reminderDescription').value;
        const dateTime = document.getElementById('reminderDate').value;
        const repeat = document.getElementById('reminderRepeat').checked;
        addReminder(title, description, dateTime, repeat);
        document.getElementById('reminderTitle').value = '';
        document.getElementById('reminderDescription').value = '';
        document.getElementById('reminderDate').value = '';
        document.getElementById('reminderRepeat').checked = false;
    });
}

// Make functions globally available
window.deleteReminder = deleteReminder;
window.toggleReminder = toggleReminder;

// Initialize
if (document.getElementById('reminders')) {
    loadReminders();
}

