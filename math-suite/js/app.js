/**
 * Main App Bootstrap - Wire all modules together
 */

const App = (() => {
    'use strict';

    // Configuration
    const config = {
        defaultTab: 'derivatives',
        darkModeStorageKey: 'mathSuite_darkMode',
        lang: 'ar'
    };

    /**
     * Initialize the application
     */
    function init() {
        console.log('🚀 Initializing Math Suite...');

        setupLanguage();
        setupTheme();
        setupTabs();
        setupDerivatives();
        setupIntegrals();
        setupLimits();
        setupMatrices();
        setupEventListeners();

        console.log('✅ Math Suite Ready!');
    }

    /**
     * Setup language switching
     */
    function setupLanguage() {
        const langSelect = document.getElementById('langSelect');
        if (!langSelect) return;

        langSelect.addEventListener('change', (e) => {
            config.lang = e.target.value;
            const body = document.body;

            if (e.target.value === 'en') {
                body.dir = 'ltr';
                body.lang = 'en';
                Utils.showNotification('Language switched to English');
            } else {
                body.dir = 'rtl';
                body.lang = 'ar';
                Utils.showNotification('تم تبديل اللغة إلى العربية');
            }
        });
    }

    /**
     * Setup theme toggle
     */
    function setupTheme() {
        const themeBtn = document.getElementById('themeToggle');
        if (!themeBtn) return;

        // Load saved preference
        const savedDarkMode = localStorage.getItem(config.darkModeStorageKey) === 'true';
        if (savedDarkMode) {
            document.body.classList.add('dark-mode');
            themeBtn.textContent = '☀️';
        }

        themeBtn.addEventListener('click', () => {
            const isDarkMode = document.body.classList.toggle('dark-mode');
            themeBtn.textContent = isDarkMode ? '☀️' : '🌙';
            localStorage.setItem(config.darkModeStorageKey, isDarkMode);
        });
    }

    /**
     * Setup tab navigation
     */
    function setupTabs() {
        const tabBtns = document.querySelectorAll('.tab-btn');
        const tabContents = document.querySelectorAll('.tab-content');

        tabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const tabName = btn.dataset.tab;

                // Remove active class from all
                tabBtns.forEach(b => b.classList.remove('active'));
                tabContents.forEach(c => c.classList.remove('active'));

                // Add active class to selected
                btn.classList.add('active');
                document.getElementById(`${tabName}-tab`)?.classList.add('active');
            });
        });
    }

    /**
     * Setup Derivatives tab
     */
    function setupDerivatives() {
        const calcBtn = document.getElementById('calcDerivativeBtn');
        const input = document.getElementById('derivativeInput');
        const order = document.getElementById('derivativeOrder');
        const output = document.getElementById('derivativeOutput');
        const stepsDiv = document.getElementById('derivativeSteps');
        const copyBtn = document.getElementById('copyDerivativeBtn');
        const graphContainer = document.getElementById('derivativeGraph');
        const examplesDiv = document.getElementById('derivativeExamples');

        if (!calcBtn) return;

        // Display examples
        displayDerivativeExamples();

        calcBtn.addEventListener('click', () => {
            const expr = input.value.trim();
            if (!expr) {
                Utils.showNotification('الرجاء إدخال دالة');
                return;
            }

            if (!Utils.isValidExpression(expr)) {
                Utils.showNotification('الصيغة غير صحيحة');
                return;
            }

            const orderNum = parseInt(order.value) || 1;
            const result = Calc.derivative(expr, 'x', orderNum);

            // Display result
            output.innerHTML = '';
            Utils.renderMath(output, result.result);

            // Display steps
            stepsDiv.innerHTML = '<h4>خطوات الحل:</h4>';
            result.steps.forEach((step, idx) => {
                stepsDiv.appendChild(Utils.generateArabicStep(idx + 1, step));
            });

            copyBtn.style.display = 'block';
            copyBtn.onclick = () => {
                Utils.copyToClipboard(result.result);
            };

            // Plot graph
            try {
                Graph.plotFunction('derivativeGraph', expr, 'x', -10, 10);
            } catch (err) {
                console.error('Graphing error:', err);
            }
        });

        // Enter key support
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') calcBtn.click();
        });
    }

    /**
     * Setup Integrals tab
     */
    function setupIntegrals() {
        const calcBtn = document.getElementById('calcIntegralBtn');
        const input = document.getElementById('integralInput');
        const typeSelect = document.getElementById('integralType');
        const lowerInput = document.getElementById('integralLower');
        const upperInput = document.getElementById('integralUpper');
        const output = document.getElementById('integralOutput');
        const stepsDiv = document.getElementById('integralSteps');
        const copyBtn = document.getElementById('copyIntegralBtn');
        const graphContainer = document.getElementById('integralGraph');

        if (!calcBtn) return;

        // Show/hide bounds based on type
        typeSelect.addEventListener('change', () => {
            const isDefinite = typeSelect.value === 'definite';
            lowerInput.style.display = isDefinite ? 'block' : 'none';
            upperInput.style.display = isDefinite ? 'block' : 'none';
        });

        // Display examples
        displayIntegralExamples();

        calcBtn.addEventListener('click', () => {
            const expr = input.value.trim();
            if (!expr) {
                Utils.showNotification('الرجاء إدخال دالة');
                return;
            }

            let result;

            if (typeSelect.value === 'indefinite') {
                result = Calc.integral(expr, 'x');
            } else {
                const lower = parseFloat(lowerInput.value);
                const upper = parseFloat(upperInput.value);

                if (isNaN(lower) || isNaN(upper)) {
                    Utils.showNotification('الرجاء إدخال حدود صحيحة');
                    return;
                }

                result = Calc.definiteIntegral(expr, 'x', lower, upper);
            }

            // Display result
            output.innerHTML = '';
            Utils.renderMath(output, result.latex || result.result);

            // Display steps
            stepsDiv.innerHTML = '<h4>خطوات الحل:</h4>';
            result.steps.forEach((step, idx) => {
                stepsDiv.appendChild(Utils.generateArabicStep(idx + 1, step));
            });

            copyBtn.style.display = 'block';
            copyBtn.onclick = () => {
                Utils.copyToClipboard(result.result || result.latex);
            };

            // Plot graph
            try {
                Graph.plotFunction('integralGraph', expr, 'x', -10, 10);
            } catch (err) {
                console.error('Graphing error:', err);
            }
        });

        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') calcBtn.click();
        });
    }

    /**
     * Setup Limits tab
     */
    function setupLimits() {
        const calcBtn = document.getElementById('calcLimitBtn');
        const input = document.getElementById('limitInput');
        const point = document.getElementById('limitPoint');
        const typeSelect = document.getElementById('limitType');
        const output = document.getElementById('limitOutput');
        const stepsDiv = document.getElementById('limitSteps');
        const copyBtn = document.getElementById('copyLimitBtn');

        if (!calcBtn) return;

        // Display examples
        displayLimitExamples();

        calcBtn.addEventListener('click', () => {
            const expr = input.value.trim();
            const limitPoint = parseFloat(point.value);

            if (!expr) {
                Utils.showNotification('الرجاء إدخال دالة');
                return;
            }

            if (isNaN(limitPoint)) {
                Utils.showNotification('الرجاء إدخال نقطة صحيحة');
                return;
            }

            const result = Calc.limit(expr, 'x', limitPoint, typeSelect.value);

            // Display result
            output.innerHTML = '';
            Utils.renderMath(output, result.latex || result.result);

            // Display steps
            stepsDiv.innerHTML = '<h4>خطوات الحل:</h4>';
            result.steps.forEach((step, idx) => {
                stepsDiv.appendChild(Utils.generateArabicStep(idx + 1, step));
            });

            copyBtn.style.display = 'block';
            copyBtn.onclick = () => {
                Utils.copyToClipboard(result.result || result.latex);
            };

            // Plot graph
            try {
                Graph.plotFunction('limitGraph', expr, 'x', limitPoint - 5, limitPoint + 5);
            } catch (err) {
                console.error('Graphing error:', err);
            }
        });

        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') calcBtn.click();
        });
    }

    /**
     * Setup Matrices tab
     */
    function setupMatrices() {
        const calcBtn = document.getElementById('calcMatrixBtn');
        const operationSelect = document.getElementById('matrixOperation');
        const matrix1Input = document.getElementById('matrix1Input');
        const matrix2Input = document.getElementById('matrix2Input');
        const output = document.getElementById('matrixOutput');
        const stepsDiv = document.getElementById('matrixSteps');
        const copyBtn = document.getElementById('copyMatrixBtn');

        if (!calcBtn) return;

        // Show/hide second matrix based on operation
        operationSelect.addEventListener('change', () => {
            const binaryOps = ['add', 'multiply'];
            matrix2Input.style.display = binaryOps.includes(operationSelect.value) ? 'block' : 'none';
        });

        // Display examples
        displayMatrixExamples();

        calcBtn.addEventListener('click', () => {
            const matrix1Str = matrix1Input.value.trim();
            if (!matrix1Str) {
                Utils.showNotification('الرجاء إدخال المصفوفة الأولى');
                return;
            }

            const matrix1 = Utils.parseMatrixInput(matrix1Str);
            if (!matrix1) {
                Utils.showNotification('صيغة المصفوفة غير صحيحة');
                return;
            }

            let result;
            const operation = operationSelect.value;

            try {
                switch (operation) {
                    case 'determinant':
                        result = Matrix.determinant(matrix1);
                        output.innerHTML = '';
                        Utils.renderMath(output, `\\text{det}(A) = ${result.result}`);
                        break;

                    case 'inverse':
                        result = Matrix.inverse(matrix1);
                        if (result.result) {
                            output.innerHTML = '';
                            Utils.renderMath(output, Utils.arrayToLatex(result.result));
                        } else {
                            output.textContent = 'خطأ: ' + result.steps[0];
                        }
                        break;

                    case 'transpose':
                        result = Matrix.transpose(matrix1);
                        output.innerHTML = '';
                        Utils.renderMath(output, Utils.arrayToLatex(result.result));
                        break;

                    case 'rank':
                        result = Matrix.rank(matrix1);
                        output.textContent = `الرتبة = ${result.result}`;
                        break;

                    case 'add':
                    case 'multiply':
                        const matrix2Str = matrix2Input.value.trim();
                        if (!matrix2Str) {
                            Utils.showNotification('الرجاء إدخال المصفوفة الثانية');
                            return;
                        }
                        const matrix2 = Utils.parseMatrixInput(matrix2Str);
                        if (!matrix2) {
                            Utils.showNotification('صيغة المصفوفة الثانية غير صحيحة');
                            return;
                        }

                        if (operation === 'add') {
                            result = Matrix.add(matrix1, matrix2);
                        } else {
                            result = Matrix.multiply(matrix1, matrix2);
                        }

                        if (result.result) {
                            output.innerHTML = '';
                            Utils.renderMath(output, Utils.arrayToLatex(result.result));
                        } else {
                            output.textContent = 'خطأ: ' + result.steps[0];
                        }
                        break;
                }

                // Display steps
                stepsDiv.innerHTML = '<h4>خطوات الحل:</h4>';
                result.steps.forEach((step, idx) => {
                    const stepDiv = document.createElement('div');
                    stepDiv.className = 'step';
                    stepDiv.innerHTML = `<strong>الخطوة ${idx + 1}:</strong> ${step}`;
                    stepsDiv.appendChild(stepDiv);
                });

                copyBtn.style.display = 'block';
                copyBtn.onclick = () => {
                    const resultText = result.result ? Utils.arrayToLatex(result.result) : result.result;
                    Utils.copyToClipboard(resultText);
                };
            } catch (err) {
                console.error('Matrix operation error:', err);
                Utils.showNotification('خطأ في العملية');
            }
        });
    }

    /**
     * Display derivative examples
     */
    function displayDerivativeExamples() {
        const examplesDiv = document.getElementById('derivativeExamples');
        if (!examplesDiv) return;

        const examples = [
            { title: 'مثال 1: الأس', q: 'x³', a: '3x²' },
            { title: 'مثال 2: متعدد الحدود', q: 'x⁴ + 3x² - 5', a: '4x³ + 6x' },
            { title: 'مثال 3: الجيب', q: 'sin(x)', a: 'cos(x)' },
            { title: 'مثال 4: مركبة', q: 'x²·sin(x)', a: '2x·sin(x) + x²·cos(x)' }
        ];

        examplesDiv.innerHTML = examples.map(ex => `
            <div class="example-card">
                <div class="example-title">${ex.title}</div>
                <div class="example-question">f(x) = ${ex.q}</div>
                <div class="example-answer"><strong>f'(x) =</strong> ${ex.a}</div>
            </div>
        `).join('');

        // Add click handlers
        examplesDiv.querySelectorAll('.example-card').forEach((card, idx) => {
            card.addEventListener('click', () => {
                document.getElementById('derivativeInput').value = examples[idx].q;
                document.getElementById('calcDerivativeBtn').click();
            });
        });
    }

    /**
     * Display integral examples
     */
    function displayIntegralExamples() {
        const examplesDiv = document.getElementById('integralExamples');
        if (!examplesDiv) return;

        const examples = [
            { title: 'مثال 1: أس', q: 'x²', a: 'x³/3 + C' },
            { title: 'مثال 2: مجموع', q: '3x² + 2x', a: 'x³ + x² + C' },
            { title: 'مثال 3: جيب', q: 'sin(x)', a: '-cos(x) + C' },
            { title: 'مثال 4: دالة أسية', q: 'e^x', a: 'e^x + C' }
        ];

        examplesDiv.innerHTML = examples.map(ex => `
            <div class="example-card">
                <div class="example-title">${ex.title}</div>
                <div class="example-question">∫ ${ex.q} dx</div>
                <div class="example-answer"><strong>=</strong> ${ex.a}</div>
            </div>
        `).join('');

        examplesDiv.querySelectorAll('.example-card').forEach((card, idx) => {
            card.addEventListener('click', () => {
                document.getElementById('integralInput').value = examples[idx].q;
                document.getElementById('integralType').value = 'indefinite';
                document.getElementById('calcIntegralBtn').click();
            });
        });
    }

    /**
     * Display limit examples
     */
    function displayLimitExamples() {
        const examplesDiv = document.getElementById('limitExamples');
        if (!examplesDiv) return;

        const examples = [
            { title: 'مثال 1: متصل', q: 'x² + 2x', point: '1', a: '3' },
            { title: 'مثال 2: شكل 0/0', q: '(x²-1)/(x-1)', point: '1', a: '2' },
            { title: 'مثال 3: مثلثي', q: 'sin(x)/x', point: '0', a: '1' },
            { title: 'مثال 4: لا نهاية', q: '1/x', point: 'ما لا نهاية', a: '0' }
        ];

        examplesDiv.innerHTML = examples.map(ex => `
            <div class="example-card">
                <div class="example-title">${ex.title}</div>
                <div class="example-question">lim(x→${ex.point}) ${ex.q}</div>
                <div class="example-answer"><strong>=</strong> ${ex.a}</div>
            </div>
        `).join('');

        examplesDiv.querySelectorAll('.example-card').forEach((card, idx) => {
            card.addEventListener('click', () => {
                document.getElementById('limitInput').value = examples[idx].q;
                document.getElementById('limitPoint').value = idx === 3 ? '1000' : examples[idx].point;
                document.getElementById('calcLimitBtn').click();
            });
        });
    }

    /**
     * Display matrix examples
     */
    function displayMatrixExamples() {
        const examplesDiv = document.getElementById('matrixExamples');
        if (!examplesDiv) return;

        const examples = [
            { title: 'مثال 1: محدد 2×2', q: '[[2,3],[1,4]]', op: 'determinant' },
            { title: 'مثال 2: معكوس', q: '[[1,2],[3,4]]', op: 'inverse' },
            { title: 'مثال 3: تحويل', q: '[[1,2],[3,4]]', op: 'transpose' },
            { title: 'مثال 4: رتبة', q: '[[1,2,3],[2,4,6]]', op: 'rank' }
        ];

        examplesDiv.innerHTML = examples.map(ex => `
            <div class="example-card">
                <div class="example-title">${ex.title}</div>
                <div class="example-question">A = ${ex.q}</div>
                <div class="example-answer">العملية: ${ex.op}</div>
            </div>
        `).join('');

        examplesDiv.querySelectorAll('.example-card').forEach((card, idx) => {
            card.addEventListener('click', () => {
                document.getElementById('matrix1Input').value = examples[idx].q;
                document.getElementById('matrixOperation').value = examples[idx].op;
                document.getElementById('calcMatrixBtn').click();
            });
        });
    }

    /**
     * Setup general event listeners
     */
    function setupEventListeners() {
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            // Ctrl+K or Cmd+K to focus search
            if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
                e.preventDefault();
                document.getElementById('derivativeInput')?.focus();
            }
        });
    }

    // Initialize on DOM ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    // Public API
    return {
        init: init
    };
})();
