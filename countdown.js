// ===== Countdown Timer Logic =====

let countdowns = [];

// Load countdowns from localStorage
function loadCountdowns() {
    const savedCountdowns = localStorage.getItem('countdowns');
    if (savedCountdowns) {
        countdowns = JSON.parse(savedCountdowns);
    }
    renderCountdowns();
    startCountdownInterval();
}

// Save countdowns to localStorage
function saveCountdowns() {
    localStorage.setItem('countdowns', JSON.stringify(countdowns));
}

// Add new countdown
function addCountdown(name, targetDate) {
    if (name.trim() === '' || !targetDate) return;
    
    const newCountdown = {
        id: Date.now(),
        name: name.trim(),
        targetDate: targetDate,
        createdAt: new Date().toISOString()
    };
    
    countdowns.push(newCountdown);
    saveCountdowns();
    renderCountdowns();
}

// Delete countdown
function deleteCountdown(id) {
    countdowns = countdowns.filter(c => c.id !== id);
    saveCountdowns();
    renderCountdowns();
}

// Calculate time remaining
function getTimeRemaining(targetDate) {
    const now = new Date().getTime();
    const target = new Date(targetDate).getTime();
    const difference = target - now;
    
    if (difference <= 0) {
        return { expired: true, days: 0, hours: 0, minutes: 0, seconds: 0 };
    }
    
    return {
        expired: false,
        days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((difference % (1000 * 60)) / 1000)
    };
}

// Format time remaining
function formatTimeRemaining(time) {
    if (time.expired) {
        return 'انتهى الوقت!';
    }
    
    if (time.days > 0) {
        return `${time.days} يوم ${time.hours} ساعة ${time.minutes} دقيقة`;
    } else if (time.hours > 0) {
        return `${time.hours} ساعة ${time.minutes} دقيقة ${time.seconds} ثانية`;
    } else if (time.minutes > 0) {
        return `${time.minutes} دقيقة ${time.seconds} ثانية`;
    } else {
        return `${time.seconds} ثانية`;
    }
}

// Render countdowns
function renderCountdowns() {
    const countdownList = document.getElementById('countdownList');
    
    if (countdowns.length === 0) {
        countdownList.innerHTML = '<p style="text-align: center; color: var(--text-secondary); padding: 2rem;">لا توجد عدادات تنازلية. أضف حدثًا للبدء!</p>';
        return;
    }
    
    countdownList.innerHTML = countdowns.map(countdown => {
        const time = getTimeRemaining(countdown.targetDate);
        const targetDate = new Date(countdown.targetDate).toLocaleDateString('ar-SA', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
        
        return `
            <div class="countdown-card ${time.expired ? 'expired' : ''}">
                <div class="countdown-header">
                    <h3 class="countdown-name">${escapeHtml(countdown.name)}</h3>
                    <button class="countdown-delete" onclick="deleteCountdown(${countdown.id})">حذف</button>
                </div>
                <div class="countdown-time">${formatTimeRemaining(time)}</div>
                <div class="countdown-target">📅 ${targetDate}</div>
            </div>
        `;
    }).join('');
}

// Start countdown interval
function startCountdownInterval() {
    setInterval(() => {
        renderCountdowns();
    }, 1000);
}

// Escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Event Listeners
if (document.getElementById('addCountdownBtn')) {
    document.getElementById('addCountdownBtn').addEventListener('click', () => {
        const name = document.getElementById('countdownName').value;
        const date = document.getElementById('countdownDate').value;
        addCountdown(name, date);
        document.getElementById('countdownName').value = '';
        document.getElementById('countdownDate').value = '';
    });
}

// Make functions globally available
window.deleteCountdown = deleteCountdown;

// Initialize
if (document.getElementById('countdown')) {
    loadCountdowns();
}

