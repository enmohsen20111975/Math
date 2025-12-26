/**
 * Lessons Module - Load and display markdown lessons with KaTeX rendering
 */

const Lessons = (() => {
    'use strict';

    const lessons = {
        derivatives: {
            ar: 'lessons/derivatives.ar.md',
            title: 'الدرس الأول: المشتقات'
        },
        integrals: {
            ar: 'lessons/integrals.ar.md',
            title: 'الدرس الثاني: التكاملات'
        },
        limits: {
            ar: 'lessons/limits.ar.md',
            title: 'الدرس الثالث: النهايات'
        },
        'linear-algebra': {
            ar: 'lessons/linear-algebra.ar.md',
            title: 'الدرس الرابع: الجبر الخطي'
        }
    };

    /**
     * Load and render a lesson
     */
    async function loadLesson(lessonKey) {
        const container = document.getElementById('lessonContent');
        if (!container) return;

        const lesson = lessons[lessonKey];
        if (!lesson) {
            container.innerHTML = '<p>الدرس غير موجود</p>';
            return;
        }

        try {
            container.innerHTML = '<p>جاري التحميل...</p>';

            const response = await fetch(lesson.ar);
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            const markdown = await response.text();
            const html = marked.parse(markdown);

            container.innerHTML = html;

            // Render all KaTeX expressions
            renderMathInElement(container, {
                delimiters: [
                    { left: '$$', right: '$$', display: true },
                    { left: '$', right: '$', display: false }
                ]
            });

            // Highlight code blocks
            container.querySelectorAll('pre code').forEach(block => {
                block.classList.add('language-javascript');
            });

        } catch (err) {
            console.error('Error loading lesson:', err);
            container.innerHTML = '<p>خطأ في تحميل الدرس. حاول لاحقًا.</p>';
        }
    }

    /**
     * Render math in element using KaTeX
     */
    function renderMathInElement(element, config) {
        if (typeof renderMathInElement === 'undefined') {
            // Fallback if auto-render is not loaded
            element.querySelectorAll('[class*="math"]').forEach(el => {
                try {
                    const text = el.textContent;
                    if (text.includes('$')) {
                        katex.render(text.replace(/\$/g, ''), el, {
                            throwOnError: false,
                            displayMode: true
                        });
                    }
                } catch (e) {
                    console.error('KaTeX error:', e);
                }
            });
            return;
        }

        // Use the actual auto-render if available
        try {
            window.renderMathInElement(element, config);
        } catch (err) {
            console.error('Error rendering math:', err);
        }
    }

    /**
     * Get all lessons
     */
    function getAllLessons() {
        return Object.keys(lessons).map(key => ({
            key: key,
            title: lessons[key].title
        }));
    }

    /**
     * Initialize lessons UI
     */
    function init() {
        const lessonBtns = document.querySelectorAll('.lesson-btn');
        lessonBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                // Remove active class from all buttons
                lessonBtns.forEach(b => b.classList.remove('active'));
                // Add active class to clicked button
                e.target.classList.add('active');
                // Load the lesson
                const lessonKey = e.target.dataset.lesson;
                loadLesson(lessonKey);
            });
        });
    }

    // Auto-initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    // Public API
    return {
        loadLesson: loadLesson,
        getAllLessons: getAllLessons,
        init: init
    };
})();
