const crypto = require('crypto');
const moment = require('moment-timezone');

// Generate OTP (6-digit numeric)
const generateOTP = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
};

// Generate random password (no special characters, no numbers, mixed case)
const generatePassword = (length = 8) => {
    const lowercase = 'abcdefghijklmnopqrstuvwxyz';
    const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    
    let password = '';
    
    // Ensure at least one uppercase and one lowercase
    password += lowercase.charAt(Math.floor(Math.random() * lowercase.length));
    password += uppercase.charAt(Math.floor(Math.random() * uppercase.length));
    
    // Fill the rest with random mix
    const allChars = lowercase + uppercase;
    for (let i = 2; i < length; i++) {
        password += allChars.charAt(Math.floor(Math.random() * allChars.length));
    }
    
    // Shuffle the password
    return password.split('').sort(() => Math.random() - 0.5).join('');
};

// Generate unique filename
const generateUniqueFilename = (originalName) => {
    const ext = originalName.split('.').pop();
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2);
    return `${timestamp}_${random}.${ext}`;
};

// Format currency
const formatCurrency = (amount, currency = 'INR') => {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: currency,
        minimumFractionDigits: 2
    }).format(amount);
};

// Format date for different timezones
const formatDate = (date, timezone = 'Asia/Kolkata', format = 'YYYY-MM-DD HH:mm:ss') => {
    return moment(date).tz(timezone).format(format);
};

// Check if time is within allowed range (IST)
const isTimeInRange = (startHour, endHour, timezone = 'Asia/Kolkata') => {
    const now = moment().tz(timezone);
    const currentHour = now.hour();
    return currentHour >= startHour && currentHour < endHour;
};

// Get IST time
const getISTTime = () => {
    return moment().tz('Asia/Kolkata').toDate();
};

// Validate email
const isValidEmail = (email) => {
    const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
    return emailRegex.test(email);
};

// Validate phone number (Indian format)
const isValidPhone = (phone) => {
    const phoneRegex = /^[0-9]{10}$/;
    return phoneRegex.test(phone);
};

// Sanitize filename
const sanitizeFilename = (filename) => {
    return filename.replace(/[^a-z0-9.-]/gi, '_').toLowerCase();
};

// Calculate age from date of birth
const calculateAge = (dateOfBirth) => {
    const today = new Date();
    const birthDate = new Date(dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--;
    }
    
    return age;
};

// Generate random string
const generateRandomString = (length = 10) => {
    return crypto.randomBytes(length).toString('hex').substring(0, length);
};

// Hash string using SHA256
const hashString = (str) => {
    return crypto.createHash('sha256').update(str).digest('hex');
};

// Validate strong password
const isStrongPassword = (password) => {
    // At least 8 characters, one uppercase, one lowercase, one number, one special character
    const strongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    return strongPasswordRegex.test(password);
};

// Get file extension
const getFileExtension = (filename) => {
    return filename.split('.').pop().toLowerCase();
};

// Check if file is image
const isImageFile = (filename) => {
    const imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp', 'svg'];
    const ext = getFileExtension(filename);
    return imageExtensions.includes(ext);
};

// Check if file is video
const isVideoFile = (filename) => {
    const videoExtensions = ['mp4', 'avi', 'mov', 'wmv', 'flv', 'webm', 'mkv', '3gp'];
    const ext = getFileExtension(filename);
    return videoExtensions.includes(ext);
};

// Convert bytes to human readable format
const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

// Generate pagination metadata
const generatePaginationData = (page, limit, totalItems) => {
    const totalPages = Math.ceil(totalItems / limit);
    const hasNextPage = page < totalPages;
    const hasPrevPage = page > 1;
    
    return {
        currentPage: page,
        totalPages,
        totalItems,
        itemsPerPage: limit,
        hasNextPage,
        hasPrevPage,
        nextPage: hasNextPage ? page + 1 : null,
        prevPage: hasPrevPage ? page - 1 : null
    };
};

// Debounce function
const debounce = (func, wait) => {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
};

// Throttle function
const throttle = (func, limit) => {
    let inThrottle;
    return function() {
        const args = arguments;
        const context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
};

// Deep clone object
const deepClone = (obj) => {
    return JSON.parse(JSON.stringify(obj));
};

// Remove undefined/null values from object
const cleanObject = (obj) => {
    const cleaned = {};
    for (const [key, value] of Object.entries(obj)) {
        if (value !== undefined && value !== null && value !== '') {
            if (typeof value === 'object' && !Array.isArray(value)) {
                const nestedCleaned = cleanObject(value);
                if (Object.keys(nestedCleaned).length > 0) {
                    cleaned[key] = nestedCleaned;
                }
            } else {
                cleaned[key] = value;
            }
        }
    }
    return cleaned;
};

// Generate slug from text
const generateSlug = (text) => {
    return text
        .toLowerCase()
        .replace(/[^\w ]+/g, '')
        .replace(/ +/g, '-');
};

// Escape HTML
const escapeHTML = (text) => {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    
    return text.replace(/[&<>"']/g, (m) => map[m]);
};

// Get time difference in human readable format
const getTimeDifference = (date) => {
    return moment(date).fromNow();
};

// Check if date is today
const isToday = (date) => {
    const today = moment().startOf('day');
    const checkDate = moment(date).startOf('day');
    return today.isSame(checkDate);
};

// Get start and end of day
const getStartOfDay = (date = new Date()) => {
    return moment(date).startOf('day').toDate();
};

const getEndOfDay = (date = new Date()) => {
    return moment(date).endOf('day').toDate();
};

// Convert string to title case
const toTitleCase = (str) => {
    return str.replace(/\w\S*/g, (txt) => {
        return txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase();
    });
};

// Generate invoice number
const generateInvoiceNumber = (prefix = 'CC') => {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const timestamp = Date.now().toString().slice(-6);
    
    return `${prefix}-${year}${month}${day}-${timestamp}`;
};

module.exports = {
    generateOTP,
    generatePassword,
    generateUniqueFilename,
    formatCurrency,
    formatDate,
    isTimeInRange,
    getISTTime,
    isValidEmail,
    isValidPhone,
    sanitizeFilename,
    calculateAge,
    generateRandomString,
    hashString,
    isStrongPassword,
    getFileExtension,
    isImageFile,
    isVideoFile,
    formatFileSize,
    generatePaginationData,
    debounce,
    throttle,
    deepClone,
    cleanObject,
    generateSlug,
    escapeHTML,
    getTimeDifference,
    isToday,
    getStartOfDay,
    getEndOfDay,
    toTitleCase,
    generateInvoiceNumber
};