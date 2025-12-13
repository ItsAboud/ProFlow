// ===== Pomodoro Timer Logic =====

let timerInterval = null;
let timeLeft = 25 * 60; // 25 minutes in seconds
let isRunning = false;
let isBreak = false;
let totalSeconds = 25 * 60;

const timerTime = document.getElementById('timerTime');
const timerLabel = document.getElementById('timerLabel');
const timerProgress = document.getElementById('timerProgress');
const timerStart = document.getElementById('timerStart');
const timerPause = document.getElementById('timerPause');
const timerReset = document.getElementById('timerReset');
const timerDuration = document.getElementById('timerDuration');

// Load saved settings
function loadTimerSettings() {
    const savedDuration = localStorage.getItem('timerDuration');
    if (savedDuration) {
        timerDuration.value = savedDuration;
        totalSeconds = parseInt(savedDuration) * 60;
        timeLeft = totalSeconds;
        updateDisplay();
    }
}

// Save timer settings
function saveTimerSettings() {
    localStorage.setItem('timerDuration', timerDuration.value);
}

// Update display
function updateDisplay() {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    timerTime.textContent = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    
    // Update progress circle
    const circumference = 2 * Math.PI * 45;
    const progress = (totalSeconds - timeLeft) / totalSeconds;
    const offset = circumference * (1 - progress);
    timerProgress.style.strokeDashoffset = offset;
    
    // Update label
    timerLabel.textContent = isBreak ? 'استراحة' : 'جلسة عمل';
}

// Start timer
function startTimer() {
    if (isRunning) return;
    
    isRunning = true;
    timerStart.disabled = true;
    timerPause.disabled = false;
    
    timerInterval = setInterval(() => {
        timeLeft--;
        updateDisplay();
        
        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            timerComplete();
        }
    }, 1000);
}

// Pause timer
function pauseTimer() {
    if (!isRunning) return;
    
    isRunning = false;
    clearInterval(timerInterval);
    timerStart.disabled = false;
    timerPause.disabled = true;
}

// Reset timer
function resetTimer() {
    isRunning = false;
    clearInterval(timerInterval);
    totalSeconds = parseInt(timerDuration.value) * 60;
    timeLeft = totalSeconds;
    isBreak = false;
    updateDisplay();
    timerStart.disabled = false;
    timerPause.disabled = true;
    
    // Play reset sound (optional)
    playSound('reset');
}

// Timer complete
function timerComplete() {
    isRunning = false;
    clearInterval(timerInterval);
    timerStart.disabled = false;
    timerPause.disabled = true;
    
    // Play completion sound
    playSound('complete');
    
    // Show notification
    showNotification(isBreak ? 'انتهت الاستراحة!' : 'انتهت جلسة العمل!');
    
    // Switch to break or work
    if (!isBreak) {
        // Save statistics
        const sessions = parseInt(localStorage.getItem('timerSessions') || '0') + 1;
        const minutes = parseInt(localStorage.getItem('timerMinutes') || '0') + Math.floor(totalSeconds / 60);
        localStorage.setItem('timerSessions', sessions.toString());
        localStorage.setItem('timerMinutes', minutes.toString());
        
        // Switch to break (5 minutes)
        isBreak = true;
        totalSeconds = 5 * 60;
        timeLeft = totalSeconds;
        updateDisplay();
    } else {
        // Switch back to work
        isBreak = false;
        totalSeconds = parseInt(timerDuration.value) * 60;
        timeLeft = totalSeconds;
        updateDisplay();
    }
}

// Play sound
function playSound(type) {
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        if (type === 'complete') {
            oscillator.frequency.value = 800;
            gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.5);
        } else if (type === 'reset') {
            oscillator.frequency.value = 400;
            gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.2);
        }
    } catch (e) {
        console.log('Audio not supported');
    }
}

// Show notification
function showNotification(message) {
    // Check if browser supports notifications
    if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('ProFlow Timer', {
            body: message,
            icon: '⚡'
        });
    } else if ('Notification' in window && Notification.permission !== 'denied') {
        Notification.requestPermission().then(permission => {
            if (permission === 'granted') {
                new Notification('ProFlow Timer', {
                    body: message,
                    icon: '⚡'
                });
            }
        });
    }
}

// Request notification permission on load
if ('Notification' in window && Notification.permission === 'default') {
    // Request permission when user interacts with timer
    timerStart.addEventListener('click', () => {
        if (Notification.permission === 'default') {
            Notification.requestPermission();
        }
    });
}

// Event Listeners
timerStart.addEventListener('click', startTimer);
timerPause.addEventListener('click', pauseTimer);
timerReset.addEventListener('click', resetTimer);

timerDuration.addEventListener('change', () => {
    if (!isRunning) {
        totalSeconds = parseInt(timerDuration.value) * 60;
        timeLeft = totalSeconds;
        updateDisplay();
        saveTimerSettings();
    }
});

// Initialize
if (document.getElementById('timer')) {
    loadTimerSettings();
    updateDisplay();
}

