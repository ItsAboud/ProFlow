// ===== Password Generator Logic =====

// Generate password
function generatePassword() {
    const length = parseInt(document.getElementById('passwordLength').value) || 16;
    const uppercase = document.getElementById('passwordUppercase').checked;
    const lowercase = document.getElementById('passwordLowercase').checked;
    const numbers = document.getElementById('passwordNumbers').checked;
    const symbols = document.getElementById('passwordSymbols').checked;
    
    // Validate at least one option is selected
    if (!uppercase && !lowercase && !numbers && !symbols) {
        alert('يرجى اختيار نوع واحد على الأقل من الأحرف');
        return;
    }
    
    // Character sets
    const uppercaseChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const lowercaseChars = 'abcdefghijklmnopqrstuvwxyz';
    const numberChars = '0123456789';
    const symbolChars = '!@#$%^&*()_+-=[]{}|;:,.<>?';
    
    // Build character pool
    let charPool = '';
    if (uppercase) charPool += uppercaseChars;
    if (lowercase) charPool += lowercaseChars;
    if (numbers) charPool += numberChars;
    if (symbols) charPool += symbolChars;
    
    // Generate password
    let password = '';
    for (let i = 0; i < length; i++) {
        const randomIndex = Math.floor(Math.random() * charPool.length);
        password += charPool[randomIndex];
    }
    
    // Ensure at least one character from each selected type
    if (uppercase && !/[A-Z]/.test(password)) {
        const randomUpper = uppercaseChars[Math.floor(Math.random() * uppercaseChars.length)];
        password = randomUpper + password.slice(1);
    }
    if (lowercase && !/[a-z]/.test(password)) {
        const randomLower = lowercaseChars[Math.floor(Math.random() * lowercaseChars.length)];
        password = password.slice(0, -1) + randomLower;
    }
    if (numbers && !/[0-9]/.test(password)) {
        const randomNumber = numberChars[Math.floor(Math.random() * numberChars.length)];
        password = password.slice(0, 1) + randomNumber + password.slice(2);
    }
    if (symbols && !/[!@#$%^&*()_+\-=\[\]{}|;:,.<>?]/.test(password)) {
        const randomSymbol = symbolChars[Math.floor(Math.random() * symbolChars.length)];
        password = password.slice(0, 2) + randomSymbol + password.slice(3);
    }
    
    // Display password
    document.getElementById('passwordOutput').value = password;
}

// Copy password to clipboard
function copyPassword() {
    const passwordOutput = document.getElementById('passwordOutput');
    passwordOutput.select();
    passwordOutput.setSelectionRange(0, 99999); // For mobile devices
    
    try {
        document.execCommand('copy');
        
        // Show feedback
        const copyBtn = document.getElementById('copyPasswordBtn');
        const originalText = copyBtn.textContent;
        copyBtn.textContent = 'تم النسخ!';
        copyBtn.style.background = 'var(--success-color)';
        
        setTimeout(() => {
            copyBtn.textContent = originalText;
            copyBtn.style.background = '';
        }, 2000);
    } catch (err) {
        alert('فشل النسخ. يرجى نسخ كلمة المرور يدويًا');
    }
}

// Update length display
function updateLengthDisplay() {
    const length = document.getElementById('passwordLength').value;
    document.getElementById('passwordLengthValue').textContent = length;
}

// Event Listeners
if (document.getElementById('generatePasswordBtn')) {
    document.getElementById('generatePasswordBtn').addEventListener('click', generatePassword);
}

if (document.getElementById('copyPasswordBtn')) {
    document.getElementById('copyPasswordBtn').addEventListener('click', copyPassword);
}

if (document.getElementById('passwordLength')) {
    document.getElementById('passwordLength').addEventListener('input', updateLengthDisplay);
}

// Generate password on page load
if (document.getElementById('password')) {
    generatePassword();
    updateLengthDisplay();
}

