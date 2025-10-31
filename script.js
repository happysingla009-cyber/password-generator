// Enhanced character sets
const characterSets = {
    uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    lowercase: 'abcdefghijklmnopqrstuvwxyz',
    numbers: '0123456789',
    symbols: '!@#$%^&*()_+-=[]{}|;:,.<>?',
    similar: 'iIl1O0' // Characters to exclude if similar option is checked
};

// Memorable password word lists
const memorableWords = [
    'apple', 'banana', 'river', 'mountain', 'ocean', 'forest', 'sunset', 
    'dragon', 'castle', 'planet', 'star', 'comet', 'music', 'guitar',
    'piano', 'coffee', 'book', 'window', 'door', 'cloud', 'rain', 'snow',
    'fire', 'water', 'earth', 'air', 'heart', 'smile', 'dream', 'light'
];

// DOM elements
const elements = {
    passwordText: document.getElementById('passwordText'),
    refreshBtn: document.getElementById('refreshBtn'),
    copyBtn: document.getElementById('copyBtn'),
    speakBtn: document.getElementById('speakBtn'),
    lengthSlider: document.getElementById('length'),
    lengthValue: document.getElementById('lengthValue'),
    uppercase: document.getElementById('uppercase'),
    numbers: document.getElementById('numbers'),
    symbols: document.getElementById('symbols'),
    similar: document.getElementById('similar'),
    strengthValue: document.getElementById('strengthValue'),
    strengthFill: document.getElementById('strengthFill'),
    strengthDesc: document.getElementById('strengthDesc'),
    historyList: document.getElementById('historyList'),
    themeBtn: document.getElementById('themeBtn'),
    notification: document.getElementById('notification'),
    notificationText: document.getElementById('notificationText'),
    typeBtns: document.querySelectorAll('.type-btn')
};

// App state
let state = {
    passwordType: 'random',
    history: JSON.parse(localStorage.getItem('passwordHistory')) || [],
    darkMode: localStorage.getItem('darkMode') === 'true'
};

// Initialize the app
function init() {
    loadSettings();
    setupEventListeners();
    generatePassword();
    updateHistoryDisplay();
    applyTheme();
}

// Load saved settings
function loadSettings() {
    const savedLength = localStorage.getItem('passwordLength');
    if (savedLength) {
        elements.lengthSlider.value = savedLength;
        elements.lengthValue.textContent = savedLength;
    }
}

// Set up event listeners
function setupEventListeners() {
    // Password generation
    elements.refreshBtn.addEventListener('click', generatePassword);
    elements.lengthSlider.addEventListener('input', updateLengthValue);
    
    // Options changes
    elements.uppercase.addEventListener('change', generatePassword);
    elements.numbers.addEventListener('change', generatePassword);
    elements.symbols.addEventListener('change', generatePassword);
    elements.similar.addEventListener('change', generatePassword);
    
    // Actions
    elements.copyBtn.addEventListener('click', copyToClipboard);
    elements.speakBtn.addEventListener('click', speakPassword);
    
    // Password type buttons
    elements.typeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            elements.typeBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            state.passwordType = btn.dataset.type;
            generatePassword();
        });
    });
    
    // Theme toggle
    elements.themeBtn.addEventListener('click', toggleTheme);
}

// Update length value display
function updateLengthValue() {
    elements.lengthValue.textContent = elements.lengthSlider.value;
    localStorage.setItem('passwordLength', elements.lengthSlider.value);
    generatePassword();
}

// Generate password based on selected type
function generatePassword() {
    let password = '';
    
    switch (state.passwordType) {
        case 'memorable':
            password = generateMemorablePassword();
            break;
        case 'pin':
            password = generatePin();
            break;
        default:
            password = generateRandomPassword();
    }
    
    elements.passwordText.textContent = password;
    updateStrengthIndicator(password);
    addToHistory(password);
}

// Generate random password
function generateRandomPassword() {
    let characters = characterSets.lowercase;
    let password = '';
    const length = parseInt(elements.lengthSlider.value);
    
    // Add selected character sets
    if (elements.uppercase.checked) characters += characterSets.uppercase;
    if (elements.numbers.checked) characters += characterSets.numbers;
    if (elements.symbols.checked) characters += characterSets.symbols;
    
    // Filter out similar characters if option is checked
    if (elements.similar.checked) {
        characters = characters.split('').filter(char => 
            !characterSets.similar.includes(char)
        ).join('');
    }
    
    // Generate password
    for (let i = 0; i < length; i++) {
        const randomIndex = Math.floor(Math.random() * characters.length);
        password += characters[randomIndex];
    }
    
    return password;
}

// Generate memorable password
function generateMemorablePassword() {
    const wordCount = Math.max(2, Math.floor(parseInt(elements.lengthSlider.value) / 5));
    let password = '';
    
    for (let i = 0; i < wordCount; i++) {
        const randomIndex = Math.floor(Math.random() * memorableWords.length);
        password += memorableWords[randomIndex];
        
        if (i < wordCount - 1) {
            // Add separator (number or symbol)
            const separators = elements.numbers.checked ? '0123456789' : '';
            const separator = separators[Math.floor(Math.random() * separators.length)] || '-';
            password += separator;
        }
    }
    
    // Capitalize first letter of each word if uppercase is enabled
    if (elements.uppercase.checked) {
        password = password.replace(/(^|\W)(\w)/g, match => match.toUpperCase());
    }
    
    return password;
}

// Generate PIN
function generatePin() {
    const length = parseInt(elements.lengthSlider.value);
    let pin = '';
    
    for (let i = 0; i < length; i++) {
        pin += Math.floor(Math.random() * 10);
    }
    
    return pin;
}

// Calculate password strength with more detailed analysis
function updateStrengthIndicator(password) {
    let strength = 0;
    const length = password.length;
    
    // Length contributes up to 40%
    strength += Math.min(40, (length / 30) * 40);
    
    // Character variety (up to 30%)
    const hasUpper = /[A-Z]/.test(password);
    const hasLower = /[a-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSymbol = /[^A-Za-z0-9]/.test(password);
    
    if (hasUpper) strength += 7.5;
    if (hasLower) strength += 7.5;
    if (hasNumber) strength += 7.5;
    if (hasSymbol) strength += 7.5;
    
    // Entropy/Uniqueness (up to 30%)
    const uniqueChars = new Set(password).size;
    strength += Math.min(30, (uniqueChars / length) * 30);
    
    // Cap at 100
    strength = Math.min(100, Math.max(0, Math.round(strength)));
    
    // Update strength display
    let strengthText, strengthColor, description;
    
    if (strength >= 80) {
        strengthText = 'Very Strong';
        strengthColor = '#4CAF50';
        description = 'Excellent! This password would take centuries to crack.';
    } else if (strength >= 60) {
        strengthText = 'Strong';
        strengthColor = '#8BC34A';
        description = 'Good job! This password provides strong security.';
    } else if (strength >= 40) {
        strengthText = 'Medium';
        strengthColor = '#FFC107';
        description = 'Not bad, but could be stronger. Consider adding more characters or variety.';
    } else if (strength >= 20) {
        strengthText = 'Weak';
        strengthColor = '#FF9800';
        description = 'This password is vulnerable. Try adding more characters or different character types.';
    } else {
        strengthText = 'Very Weak';
        strengthColor = '#F44336';
        description = 'This password can be cracked instantly. Please choose a stronger one.';
    }
    
    elements.strengthValue.textContent = strengthText;
    elements.strengthValue.style.color = strengthColor;
    elements.strengthFill.style.width = `${strength}%`;
    elements.strengthFill.style.backgroundColor = strengthColor;
    elements.strengthDesc.textContent = description;
}

// Copy to clipboard with enhanced feedback
function copyToClipboard() {
    const password = elements.passwordText.textContent;
    
    if (!password || password === 'Your password will appear here') {
        showNotification('Generate a password first!', 'warning');
        return;
    }
    
    navigator.clipboard.writeText(password).then(() => {
        showNotification('Password copied to clipboard!', 'success');
        elements.copyBtn.innerHTML = '<i class="fas fa-check"></i> Copied!';
        
        setTimeout(() => {
            elements.copyBtn.innerHTML = '<i class="fas fa-copy"></i> Copy';
        }, 2000);
    }).catch(err => {
        showNotification('Failed to copy. Please try again.', 'error');
        console.error('Failed to copy: ', err);
    });
}

// Speak password (text-to-speech)
function speakPassword() {
    const password = elements.passwordText.textContent;
    
    if (!password || password === 'Your password will appear here') {
        showNotification('Generate a password first!', 'warning');
        return;
    }
    
    if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(password.replace(/(.)/g, '$1 '));
        utterance.rate = 0.8;
        speechSynthesis.speak(utterance);
        showNotification('Speaking password...', 'info');
    } else {
        showNotification('Text-to-speech not supported in your browser', 'error');
    }
}

// Add password to history
function addToHistory(password) {
    // Add to beginning of array
    state.history.unshift({
        password: password,
        timestamp: new Date().toLocaleString(),
        strength: elements.strengthValue.textContent
    });
    
    // Keep only last 10 items
    state.history = state.history.slice(0, 10);
    
    // Save to localStorage
    localStorage.setItem('passwordHistory', JSON.stringify(state.history));
    
    // Update display
    updateHistoryDisplay();
}

// Update history display
function updateHistoryDisplay() {
    if (state.history.length === 0) {
        elements.historyList.innerHTML = '<div class="empty-history">No passwords generated yet</div>';
        return;
    }
    
    elements.historyList.innerHTML = state.history.map((item, index) => `
        <div class="history-item">
            <div class="history-password">${item.password}</div>
            <div class="history-details">
                <small>${item.timestamp}</small>
                <span class="strength-badge ${item.strength.toLowerCase().replace(' ', '-')}">${item.strength}</span>
            </div>
        </div>
    `).join('');
}

// Toggle dark/light theme
function toggleTheme() {
    state.darkMode = !state.darkMode;
    applyTheme();
    localStorage.setItem('darkMode', state.darkMode);
}

// Apply current theme
function applyTheme() {
    if (state.darkMode) {
        document.documentElement.classList.add('dark-theme');
        elements.themeBtn.innerHTML = '<i class="fas fa-sun"></i> Light Mode';
    } else {
        document.documentElement.classList.remove('dark-theme');
        elements.themeBtn.innerHTML = '<i class="fas fa-moon"></i> Dark Mode';
    }
}

// Show notification
function showNotification(message, type = 'info') {
    elements.notificationText.textContent = message;
    elements.notification.className = `notification show ${type}`;
    
    setTimeout(() => {
        elements.notification.classList.remove('show');
    }, 3000);
}

// Initialize the app when the page loads
document.addEventListener('DOMContentLoaded', init);