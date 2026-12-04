/**
 * Ameetech Business & Economics Academy | Client Script
 * Handles Search, Quiz Interactions, Study Guide Request Modal,
 * Phone/Email Validation, and FAQ Accordions.
 */

document.addEventListener('DOMContentLoaded', () => {
    // ── 1. Client-Side Search ──
    const searchInput = document.getElementById('academy-search-input');
    const searchResults = document.getElementById('search-results');
    let searchIndex = [];

    // Fetch Search Index
    fetch('/academy/business-economics/academy-search.json')
        .then(res => res.json())
        .then(data => { searchIndex = data; })
        .catch(err => console.log('Search index loading offline or static:', err));

    if (searchInput && searchResults) {
        searchInput.addEventListener('input', (e) => {
            const query = e.target.value.trim().toLowerCase();
            if (query.length < 2) {
                searchResults.style.display = 'none';
                searchResults.innerHTML = '';
                return;
            }

            const matches = searchIndex.filter(item => 
                item.title.toLowerCase().includes(query) ||
                item.summary.toLowerCase().includes(query) ||
                item.category.toLowerCase().includes(query) ||
                (item.keywords && item.keywords.some(k => k.toLowerCase().includes(query)))
            );

            if (matches.length > 0) {
                searchResults.innerHTML = matches.map(m => `
                    <a href="${m.url}" class="search-result-item">
                        <h4>${escapeHTML(m.title)}</h4>
                        <p><span style="color:#6C2BD9;font-weight:600;">${escapeHTML(m.category)}</span> &bull; ${escapeHTML(m.summary.substring(0, 95))}...</p>
                    </a>
                `).join('');
                searchResults.style.display = 'block';
            } else {
                searchResults.innerHTML = `
                    <div class="search-empty-state">
                        <i class="fa-solid fa-magnifying-glass" style="font-size:1.5rem;color:#94a3b8;margin-bottom:8px;display:block;"></i>
                        No lessons found matching "<strong>${escapeHTML(query)}</strong>". Try searching for <em>profit, break-even, LTV, pricing,</em> or <em>opportunity cost</em>.
                    </div>
                `;
                searchResults.style.display = 'block';
            }
        });

        // Close search when clicking outside
        document.addEventListener('click', (e) => {
            if (!searchInput.contains(e.target) && !searchResults.contains(e.target)) {
                searchResults.style.display = 'none';
            }
        });
    }

    // ── 2. Interactive Knowledge Check Quiz ──
    document.querySelectorAll('.quiz-option-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const card = this.closest('.quiz-card');
            const explanation = card.querySelector('.quiz-explanation');
            const isCorrect = this.getAttribute('data-correct') === 'true';

            // Disable all buttons in this quiz card
            card.querySelectorAll('.quiz-option-btn').forEach(b => {
                b.disabled = true;
                if (b.getAttribute('data-correct') === 'true') {
                    b.classList.add('correct');
                }
            });

            if (!isCorrect) {
                this.classList.add('incorrect');
            }

            if (explanation) {
                explanation.style.display = 'block';
            }
        });
    });

    // ── 3. Study Guide WhatsApp Template Modal ──
    const modalOverlay = document.getElementById('study-guide-modal-overlay');
    const modalCloseBtn = document.getElementById('modal-close-btn');
    const guideTitleElem = document.getElementById('modal-guide-title');
    const waPreview = document.getElementById('guide-wa-preview');
    const waLink = document.getElementById('guide-whatsapp-link');
    const templatePills = Array.from(document.querySelectorAll('#wa-template-pills .wa-template-pill'));

    let currentGuideTitle = 'Comprehensive Study Guide';
    let currentTemplateKey = 'pdf';

    const buildWhatsAppMessage = (title, key) => {
        if (key === 'question') {
            return `Hello Amee Technology, please send me the PDF study guide for "${title}". I also have a quick question about this topic.`;
        }
        if (key === 'full') {
            return `Hello Amee Technology, I would like to request the complete Ameetech Business & Economics Academy PDF study guides (starting with "${title}").`;
        }
        return `Hello Amee Technology, please send me the PDF study guide for: "${title}".`;
    };

    const updateWhatsAppTemplate = () => {
        const message = buildWhatsAppMessage(currentGuideTitle, currentTemplateKey);
        if (waPreview) waPreview.textContent = message;
        if (waLink) {
            waLink.href = `https://wa.me/2348100015498?text=${encodeURIComponent(message)}`;
        }
    };

    // Open Modal
    document.querySelectorAll('[data-action="open-guide-modal"]').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            currentGuideTitle = this.getAttribute('data-guide-title') || 'Comprehensive Study Guide';
            currentTemplateKey = 'pdf';

            templatePills.forEach(p => p.classList.toggle('is-active', p.dataset.template === 'pdf'));
            if (guideTitleElem) guideTitleElem.textContent = currentGuideTitle;
            updateWhatsAppTemplate();
            if (modalOverlay) modalOverlay.classList.add('active');
        });
    });

    // Switch Template
    templatePills.forEach(pill => {
        pill.addEventListener('click', () => {
            currentTemplateKey = pill.dataset.template || 'pdf';
            templatePills.forEach(p => p.classList.toggle('is-active', p === pill));
            updateWhatsAppTemplate();
        });
    });

    // Close Modal
    if (modalCloseBtn && modalOverlay) {
        modalCloseBtn.addEventListener('click', () => modalOverlay.classList.remove('active'));
        modalOverlay.addEventListener('click', (e) => {
            if (e.target === modalOverlay) modalOverlay.classList.remove('active');
        });
    }

    // ── 4. FAQ Accordion ──
    document.querySelectorAll('.faq-header').forEach(header => {
        header.addEventListener('click', function() {
            const card = this.closest('.faq-card');
            card.classList.toggle('open');
        });
    });

    // Helpers
    function showFeedback(html, type) {
        if (!formFeedback) return;
        formFeedback.innerHTML = html;
        formFeedback.style.display = 'block';
    }

    function normalizePhoneNumber(phone) {
        // Remove spaces, hyphens, and brackets
        let clean = phone.replace(/[\s\-\(\)]/g, '');
        // Nigerian phone normalization
        if (clean.startsWith('0') && clean.length === 11) {
            clean = '+234' + clean.substring(1);
        } else if (clean.startsWith('234') && clean.length === 13) {
            clean = '+' + clean;
        } else if (!clean.startsWith('+')) {
            clean = '+' + clean;
        }
        // Basic E.164 check (between 8 and 15 digits)
        const digits = clean.replace(/\D/g, '');
        if (digits.length >= 8 && digits.length <= 15) {
            return clean;
        }
        return null;
    }

    function validateEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    function escapeHTML(str) {
        return str.replace(/[&<>'"]/g, 
            tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
        );
    }
});
