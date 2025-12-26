/**
 * Utility Functions for Math Suite
 * Contains helper functions for copying, rendering, parsing, etc.
 */

const Utils = (() => {
    'use strict';

    /**
     * Copy text to clipboard
     */
    function copyToClipboard(text) {
        return navigator.clipboard.writeText(text).then(() => {
            showNotification('تم نسخ النتيجة بنجاح');
            return true;
        }).catch(err => {
            console.error('Failed to copy:', err);
            showNotification('فشل النسخ. حاول مرة أخرى');
            return false;
        });
    }

    /**
     * Show notification message
     */
    function showNotification(message, duration = 2000) {
        const notification = document.createElement('div');
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #4caf50;
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 0.4rem;
            z-index: 1000;
            animation: slideIn 0.3s ease-out;
        `;
        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease-out';
            setTimeout(() => notification.remove(), 300);
        }, duration);
    }

    /**
     * Render mathematical expression using KaTeX
     */
    function renderMath(container, latex) {
        if (!container) return;
        
        try {
            container.innerHTML = '';
            if (latex) {
                katex.render(latex, container, {
                    throwOnError: false,
                    displayMode: true,
                    trust: (context) => ['\\href'].includes(context.command),
                });
            }
        } catch (err) {
            console.error('KaTeX rendering error:', err);
            container.textContent = latex || 'خطأ في العرض';
        }
    }

    /**
     * Parse mathematical expression string
     */
    function parseExpression(expr) {
        // Remove spaces
        expr = expr.trim().replace(/\s+/g, '');
        
        // Replace common notation with math.js format
        expr = expr.replace(/\^/g, '**'); // Power
        expr = expr.replace(/sin/g, 'sin'); // Trigonometric
        expr = expr.replace(/cos/g, 'cos');
        expr = expr.replace(/tan/g, 'tan');
        expr = expr.replace(/sqrt/g, 'sqrt');
        expr = expr.replace(/abs/g, 'abs');
        expr = expr.replace(/ln/g, 'log');
        expr = expr.replace(/log10/g, 'log10');
        
        return expr;
    }

    /**
     * Format number to specified decimal places
     */
    function formatNumber(num, decimals = 4) {
        if (typeof num !== 'number') return num;
        if (isNaN(num)) return 'undefined';
        if (!isFinite(num)) return num > 0 ? '∞' : '-∞';
        
        return Number(num.toFixed(decimals));
    }

    /**
     * Convert array to LaTeX matrix format
     */
    function arrayToLatex(arr) {
        if (!Array.isArray(arr)) return '[]';
        
        if (typeof arr[0] === 'number') {
            // Vector
            return `\\begin{pmatrix} ${arr.map(x => formatNumber(x)).join(' \\\\ ')} \\end{pmatrix}`;
        } else if (Array.isArray(arr[0])) {
            // Matrix
            const rows = arr.map(row => 
                row.map(x => formatNumber(x)).join(' & ')
            ).join(' \\\\ ');
            return `\\begin{pmatrix} ${rows} \\end{pmatrix}`;
        }
        
        return JSON.stringify(arr);
    }

    /**
     * Parse CSV or JSON input
     */
    function parseMatrixInput(input) {
        try {
            input = input.trim();
            
            // Try JSON format first
            if (input.startsWith('[')) {
                return JSON.parse(input);
            }
            
            // Try CSV format
            const rows = input.split('\n').filter(row => row.trim());
            const matrix = rows.map(row => 
                row.split(',').map(val => {
                    const num = parseFloat(val.trim());
                    return isNaN(num) ? 0 : num;
                })
            );
            
            return matrix.length > 0 ? matrix : null;
        } catch (err) {
            console.error('Matrix parsing error:', err);
            return null;
        }
    }

    /**
     * Generate Arabic step description
     */
    function generateArabicStep(stepNumber, description, latex = '') {
        const div = document.createElement('div');
        div.className = 'step';
        
        let html = `<strong>الخطوة ${stepNumber}:</strong> ${description}`;
        if (latex) {
            html += `<div style="margin-top: 0.5rem;">$$${latex}$$</div>`;
        }
        
        div.innerHTML = html;
        return div;
    }

    /**
     * Validate expression syntax
     */
    function isValidExpression(expr) {
        if (!expr || typeof expr !== 'string') return false;
        
        // Check for balanced parentheses
        let balance = 0;
        for (let char of expr) {
            if (char === '(') balance++;
            if (char === ')') balance--;
            if (balance < 0) return false;
        }
        if (balance !== 0) return false;
        
        // Check for at least one variable or number
        return /[a-zA-Z0-9]/.test(expr);
    }

    /**
     * Get random element from array
     */
    function getRandomElement(arr) {
        if (!Array.isArray(arr) || arr.length === 0) return null;
        return arr[Math.floor(Math.random() * arr.length)];
    }

    /**
     * Shuffle array (Fisher-Yates)
     */
    function shuffle(arr) {
        const result = [...arr];
        for (let i = result.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [result[i], result[j]] = [result[j], result[i]];
        }
        return result;
    }

    /**
     * Debounce function
     */
    function debounce(func, delay = 300) {
        let timeoutId;
        return function(...args) {
            clearTimeout(timeoutId);
            timeoutId = setTimeout(() => func(...args), delay);
        };
    }

    /**
     * Deep clone object
     */
    function deepClone(obj) {
        if (obj === null || typeof obj !== 'object') return obj;
        if (obj instanceof Date) return new Date(obj.getTime());
        if (obj instanceof Array) return obj.map(item => deepClone(item));
        if (obj instanceof Object) {
            const cloned = {};
            for (let key in obj) {
                if (obj.hasOwnProperty(key)) {
                    cloned[key] = deepClone(obj[key]);
                }
            }
            return cloned;
        }
    }

    /**
     * Add animation CSS to document
     */
    function addAnimationStyles() {
        if (document.getElementById('animation-styles')) return;
        
        const style = document.createElement('style');
        style.id = 'animation-styles';
        style.textContent = `
            @keyframes slideIn {
                from {
                    transform: translateX(400px);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
            
            @keyframes slideOut {
                from {
                    transform: translateX(0);
                    opacity: 1;
                }
                to {
                    transform: translateX(400px);
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(style);
    }

    /**
     * Format time (used for performance monitoring)
     */
    function formatTime(ms) {
        if (ms < 1000) return `${ms}ms`;
        return `${(ms / 1000).toFixed(2)}s`;
    }

    /**
     * Download content as file
     */
    function downloadFile(content, filename, type = 'text/plain') {
        const blob = new Blob([content], { type });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
    }

    /**
     * Load JSON file from URL
     */
    async function loadJSON(url) {
        try {
            const response = await fetch(url);
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            return await response.json();
        } catch (err) {
            console.error(`Error loading ${url}:`, err);
            return null;
        }
    }

    /**
     * Load markdown file and parse it
     */
    async function loadMarkdown(url) {
        try {
            const response = await fetch(url);
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const md = await response.text();
            return marked.parse(md);
        } catch (err) {
            console.error(`Error loading markdown ${url}:`, err);
            return '<p>خطأ في تحميل الدرس</p>';
        }
    }

    /**
     * Initialize animations on page load
     */
    function init() {
        addAnimationStyles();
    }

    // Public API
    return {
        copyToClipboard,
        showNotification,
        renderMath,
        parseExpression,
        formatNumber,
        arrayToLatex,
        parseMatrixInput,
        generateArabicStep,
        isValidExpression,
        getRandomElement,
        shuffle,
        debounce,
        deepClone,
        formatTime,
        downloadFile,
        loadJSON,
        loadMarkdown,
        init
    };
})();

// Initialize on DOM ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', Utils.init);
} else {
    Utils.init();
}
