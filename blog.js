/**
 * Ameetech Technology | Blog & Marketing Lead Generation Page Script
 * Handles Reading Progress, Active Table of Contents, Lead Form AJAX,
 * and Google Analytics 4 (GA4) Conversion Event Tracking.
 */

document.addEventListener('DOMContentLoaded', () => {
    // ── 1. Reading Progress Bar ──
    const progressBar = document.getElementById('reading-progress');
    const article = document.querySelector('.article-content');

    if (progressBar && article) {
        window.addEventListener('scroll', () => {
            const articleRect = article.getBoundingClientRect();
            const articleTop = articleRect.top + window.scrollY;
            const articleHeight = article.offsetHeight;
            const windowHeight = window.innerHeight;
            const scrollPos = window.scrollY;

            if (scrollPos < articleTop) {
                progressBar.style.width = '0%';
            } else if (scrollPos > articleTop + articleHeight - windowHeight) {
                progressBar.style.width = '100%';
            } else {
                const progress = ((scrollPos - articleTop) / (articleHeight - windowHeight)) * 100;
                progressBar.style.width = `${Math.min(100, Math.max(0, progress))}%`;
            }
        }, { passive: true });
    }

    // ── 2. Table of Contents Active Link Highlighting ──
    const tocLinks = document.querySelectorAll('.toc-link');
    const sections = document.querySelectorAll('.article-content section[id]');

    if (tocLinks.length > 0 && sections.length > 0) {
        const observerOptions = {
            root: null,
            rootMargin: '-80px 0px -60% 0px',
            threshold: 0
        };

        const sectionObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const id = entry.target.getAttribute('id');
                    tocLinks.forEach(link => {
                        if (link.getAttribute('href') === `#${id}`) {
                            link.classList.add('active');
                        } else {
                            link.classList.remove('active');
                        }
                    });
                }
            });
        }, observerOptions);

        sections.forEach(sec => sectionObserver.observe(sec));
    }

    // ── 3. Mobile Navigation Menu Toggle ──
    const menu = document.querySelector('.menu');
    const mobNav = document.querySelector('.mobile');
    const navs = document.querySelectorAll('.nav');

    if (menu && mobNav) {
        menu.addEventListener('click', () => {
            menu.classList.toggle('active');
            mobNav.classList.toggle('show');
        });

        navs.forEach(nav => {
            nav.addEventListener('click', () => {
                menu.classList.remove('active');
                mobNav.classList.remove('show');
                menu.innerHTML = '<i class="fa-solid fa-bars" title="Menu"></i><i class="fa-solid fa-xmark" title="Close Menu"></i>';
            });
        });
    }

    // ── 4. GA4 Helper Function ──
    const trackEvent = (eventName, params = {}) => {
        if (typeof window.gtag === 'function') {
            window.gtag('event', eventName, params);
        }
    };

    // Track Article View
    const pageArticleTitle = document.querySelector('h1')?.textContent.trim() || document.title;
    const pageArticleCategory = document.querySelector('meta[property="article:section"]')?.getAttribute('content') || 'Blog';
    trackEvent('article_view', {
        article_title: pageArticleTitle,
        category: pageArticleCategory,
        author: 'Aminu Muhammad'
    });

    // ── 5. Contextual CTAs and Outbound Tracking ──
    // Primary CTAs
    document.querySelectorAll('[data-cta="primary"]').forEach(el => {
        el.addEventListener('click', () => {
            trackEvent('primary_cta_click', {
                cta_text: el.textContent.trim(),
                destination: el.getAttribute('href')
            });
        });
    });

    // WhatsApp Clicks
    document.querySelectorAll('a[href*="wa.me"]').forEach(el => {
        el.addEventListener('click', () => {
            trackEvent('whatsapp_click', {
                channel: 'WhatsApp',
                source_page: window.location.pathname
            });
        });
    });

    // Phone Calls
    document.querySelectorAll('a[href^="tel:"]').forEach(el => {
        el.addEventListener('click', () => {
            trackEvent('phone_click', {
                channel: 'Phone',
                source_page: window.location.pathname
            });
        });
    });

    // Service Internal Links
    document.querySelectorAll('a[href*="#services"], a[href*="/pages/"]').forEach(el => {
        el.addEventListener('click', () => {
            trackEvent('service_link_click', {
                service_url: el.getAttribute('href'),
                anchor_text: el.textContent.trim()
            });
        });
    });

    // ── 6. Lead Enquiry Form AJAX Handler ──
    const leadForm = document.getElementById('article-lead-form');
    if (leadForm) {
        let formStarted = false;

        // Track when user first interacts with any form input
        leadForm.querySelectorAll('input, select, textarea').forEach(input => {
            input.addEventListener('focus', () => {
                if (!formStarted) {
                    formStarted = true;
                    trackEvent('contact_form_start', {
                        form_id: 'article-lead-form',
                        form_name: 'article_lead_enquiry'
                    });
                }
            }, { once: true });
        });

        leadForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const submitBtn = leadForm.querySelector('button[type="submit"]');
            const statusMsg = document.getElementById('article-lead-status');
            const originalBtnHTML = submitBtn.innerHTML;

            submitBtn.disabled = true;
            submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Submitting...';

            if (statusMsg) {
                statusMsg.style.display = 'none';
                statusMsg.className = 'lead-status-msg';
                statusMsg.textContent = '';
            }

            try {
                const formData = new FormData(leadForm);
                const response = await fetch('/', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                    body: new URLSearchParams(formData).toString()
                });

                if (response.ok || response.status === 200 || response.status === 204) {
                    submitBtn.innerHTML = '<i class="fa-solid fa-check"></i> Request Received!';
                    submitBtn.style.backgroundColor = '#10B981';

                    if (statusMsg) {
                        statusMsg.textContent = 'Thank you! Your enquiry has been received. An Ameetech technology consultant will review your business requirements and contact you within 24 hours.';
                        statusMsg.classList.add('success');
                        statusMsg.style.display = 'block';
                    }

                    // Fire lead conversion event to GA4
                    trackEvent('generate_lead', {
                        form_id: 'article-lead-form',
                        service_selected: leadForm.querySelector('[name="service"]')?.value || 'Not Specified',
                        preferred_contact: leadForm.querySelector('[name="preferred_contact"]')?.value || 'Not Specified'
                    });

                    leadForm.reset();

                    setTimeout(() => {
                        submitBtn.disabled = false;
                        submitBtn.innerHTML = originalBtnHTML;
                        submitBtn.style.backgroundColor = '';
                    }, 8000);
                } else {
                    throw new Error(`Server returned status: ${response.status}`);
                }
            } catch (err) {
                console.error('Lead form submission error:', err);
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalBtnHTML;

                if (statusMsg) {
                    statusMsg.textContent = 'We could not submit your request automatically right now. Please message us directly on WhatsApp (+234 810 001 5498) or email support@ameetechnology.com.ng.';
                    statusMsg.classList.add('error');
                    statusMsg.style.display = 'block';
                }
            }
        });
    }

    // ── 7. Blog Hub Live Search, Category Filter & Load More ──
    const searchInput = document.getElementById('blog-search-input');
    const searchClear = document.getElementById('blog-search-clear');
    const searchStatus = document.getElementById('blog-search-status');
    const noResults = document.getElementById('blog-no-results');
    const resetSearchBtn = document.getElementById('blog-reset-search');
    const filterPills = Array.from(document.querySelectorAll('#blog-filter-pills .blog-filter-pill'));
    const loadMoreWrap = document.getElementById('blog-load-more-wrap');
    const loadMoreBtn = document.getElementById('blog-load-more-btn');
    const blogCards = Array.from(document.querySelectorAll('#blog-grid .blog-card'));

    if (blogCards.length > 0 && (searchInput || filterPills.length > 0)) {
        const PAGE_SIZE = 9;
        let visibleLimit = PAGE_SIZE;
        let activeFilter = 'all';

        const filterGroups = {
            'software-ai': ['software & ai'],
            'digital-business': ['digital business'],
            'ecommerce-fintech': ['e-commerce & fintech'],
            'marketing-seo': ['marketing & seo'],
            'business-operations': ['business operations'],
            'tech-innovation': ['technology & innovation']
        };

        const cardMatchesGroup = (categoryText, group) => {
            if (group === 'all') return true;
            const keywords = filterGroups[group] || [];
            return keywords.some(kw => categoryText.includes(kw));
        };

        const renderBlogGrid = () => {
            const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
            const isFiltered = Boolean(query) || activeFilter !== 'all';

            const matchingCards = [];
            blogCards.forEach(card => {
                const title = card.querySelector('.blog-card-title')?.textContent.toLowerCase() || '';
                const category = (card.dataset.category || '').toLowerCase();
                const desc = card.querySelector('.blog-card-desc')?.textContent.toLowerCase() || '';

                const matchesQuery = !query || title.includes(query) || category.includes(query) || desc.includes(query);
                const matchesCategory = cardMatchesGroup(category, activeFilter);

                if (matchesQuery && matchesCategory) {
                    matchingCards.push(card);
                } else {
                    card.hidden = true;
                }
            });

            const limit = isFiltered ? matchingCards.length : visibleLimit;
            matchingCards.forEach((card, idx) => {
                card.hidden = idx >= limit;
            });

            if (searchClear) {
                searchClear.hidden = query.length === 0;
            }
            if (noResults) {
                noResults.hidden = matchingCards.length > 0;
            }
            if (loadMoreWrap) {
                const hasMore = !isFiltered && matchingCards.length > visibleLimit;
                loadMoreWrap.hidden = !hasMore;
                if (loadMoreBtn && hasMore) {
                    const remaining = matchingCards.length - visibleLimit;
                    loadMoreBtn.innerHTML = `Load More Articles (${remaining} more) <i class="fa-solid fa-chevron-down" aria-hidden="true"></i>`;
                }
            }
            if (searchStatus) {
                const shown = Math.min(limit, matchingCards.length);
                if (!isFiltered && shown < blogCards.length) {
                    searchStatus.textContent = `Showing ${shown} of ${blogCards.length} articles`;
                } else if (!isFiltered) {
                    searchStatus.textContent = `Showing all ${blogCards.length} articles`;
                } else if (matchingCards.length === 1) {
                    searchStatus.textContent = `1 article found`;
                } else {
                    searchStatus.textContent = `${matchingCards.length} articles found`;
                }
            }
        };

        const resetSearch = () => {
            if (searchInput) searchInput.value = '';
            activeFilter = 'all';
            visibleLimit = blogCards.length;
            filterPills.forEach(btn => btn.classList.toggle('is-active', btn.dataset.filter === 'all'));
            renderBlogGrid();
            if (searchInput) searchInput.focus();
        };

        if (searchInput) searchInput.addEventListener('input', renderBlogGrid);
        if (searchClear) searchClear.addEventListener('click', resetSearch);
        if (resetSearchBtn) resetSearchBtn.addEventListener('click', resetSearch);

        filterPills.forEach(pill => {
            pill.addEventListener('click', () => {
                activeFilter = pill.dataset.filter || 'all';
                filterPills.forEach(btn => btn.classList.toggle('is-active', btn === pill));
                renderBlogGrid();
            });
        });

        if (loadMoreBtn) {
            loadMoreBtn.addEventListener('click', () => {
                visibleLimit += PAGE_SIZE;
                renderBlogGrid();
            });
        }

        renderBlogGrid();
    }

    // ── 8. Collapsible Article Outline (Shrink to Icon & Expand) ──
    const tocCards = Array.from(document.querySelectorAll('.toc-card, .toc-widget, .toc-desktop-widget'));
    const hasMobileTocAccordion = Boolean(document.querySelector('.toc-mobile-container'));

    if (window.innerWidth <= 1024) {
        document.querySelectorAll('.toc-details[open]').forEach(details => {
            details.removeAttribute('open');
        });
    }

    tocCards.forEach(card => {
        const list = card.querySelector('ul, .toc-list, .toc-sidebar-list');
        const heading = card.querySelector('.toc-title, h3, h4');
        if (!list || !heading) return;

        if (!hasMobileTocAccordion) {
            card.classList.add('toc-card--mobile-visible');
        }

        const headerBar = document.createElement('div');
        headerBar.className = 'toc-card-header-bar';

        const icon = heading.querySelector('i');
        const labelText = heading.textContent.trim();
        heading.textContent = '';
        if (icon) heading.appendChild(icon);
        const labelSpan = document.createElement('span');
        labelSpan.className = 'toc-header-label';
        labelSpan.textContent = labelText;
        heading.appendChild(labelSpan);

        const toggleBtn = document.createElement('button');
        toggleBtn.type = 'button';
        toggleBtn.className = 'toc-toggle-btn';
        toggleBtn.setAttribute('aria-label', 'Toggle Article Outline');

        const setCollapsed = (collapsed) => {
            card.classList.toggle('is-collapsed', collapsed);
            toggleBtn.setAttribute('aria-expanded', String(!collapsed));
            toggleBtn.title = collapsed ? 'Expand Article Outline' : 'Shrink Article Outline';
            toggleBtn.innerHTML = collapsed
                ? '<i class="fa-solid fa-up-right-and-down-left-from-center" aria-hidden="true"></i>'
                : '<i class="fa-solid fa-compress" aria-hidden="true"></i>';
        };

        toggleBtn.addEventListener('click', () => {
            setCollapsed(!card.classList.contains('is-collapsed'));
        });

        heading.parentNode.insertBefore(headerBar, heading);
        headerBar.appendChild(heading);
        headerBar.appendChild(toggleBtn);

        setCollapsed(window.innerWidth <= 1024);
    });

    // ── 9. Reusable GoogleReviewCTA Component (Global Blog Articles Only) ──
    const GOOGLE_REVIEW_CONFIG = Object.freeze({
        reviewUrl: 'https://g.page/r/Ca8DqtzxZSS2EAE/review',
        heading: 'Have You Worked With Amee Technology?',
        paragraphs: [
            "Your experience matters to us. If you have used Amee Technology's services, we would appreciate your honest feedback.",
            'Your review helps other Nigerian businesses make informed decisions when choosing a technology partner. It also helps us understand what we are doing well and where we can improve.'
        ],
        buttonText: 'Write a Google Review',
        supportingText: 'Share your genuine experience with Amee Technology on Google.'
    });

    const isBlogHomepage = Boolean(document.getElementById('blog-grid')) ||
        /\/blog\/(index\.html)?$/.test(window.location.pathname);
    const isBlogArticlePage = !isBlogHomepage && (
        Boolean(document.querySelector('.article-content, .article-layout, .article-hero')) ||
        /\/blog\/[^/]+\/?/.test(window.location.pathname)
    );

    function createGoogleReviewCTA(config) {
        const section = document.createElement('section');
        section.id = 'google-review-cta';
        section.className = 'google-review-cta-section';
        section.setAttribute('aria-labelledby', 'google-review-cta-heading');

        section.innerHTML = `
            <div class="google-review-cta-card">
                <div class="google-review-cta-content">
                    <div class="google-review-cta-badge">
                        <span class="google-g-icon" aria-hidden="true">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M21.805 10.023H12.2v3.955h5.523c-.238 1.275-.961 2.356-2.048 3.08v2.56h3.314c1.94-1.786 3.06-4.417 3.06-7.537 0-.702-.063-1.377-.244-2.058z" fill="#4285F4"/>
                                <path d="M12.2 22c2.768 0 5.09-.918 6.787-2.382l-3.314-2.56c-.918.615-2.092.98-3.473.98-2.671 0-4.934-1.804-5.743-4.23H3.03v2.642C4.718 19.804 8.192 22 12.2 22z" fill="#34A853"/>
                                <path d="M6.457 13.808A5.99 5.99 0 0 1 6.143 12c0-.628.113-1.236.314-1.808V7.55H3.03A9.99 9.99 0 0 0 2 12c0 1.613.386 3.14 1.03 4.45l3.427-2.642z" fill="#FBBC05"/>
                                <path d="M12.2 5.962c1.505 0 2.857.517 3.921 1.533l2.94-2.94C17.285 2.9 14.963 2 12.2 2 8.192 2 4.718 4.196 3.03 7.55l3.427 2.642C7.266 7.766 9.529 5.962 12.2 5.962z" fill="#EA4335"/>
                            </svg>
                        </span>
                        <span>Google Customer Feedback</span>
                        <span class="google-review-stars" aria-hidden="true">
                            <i class="fa-solid fa-star"></i>
                            <i class="fa-solid fa-star"></i>
                            <i class="fa-solid fa-star"></i>
                            <i class="fa-solid fa-star"></i>
                            <i class="fa-solid fa-star"></i>
                        </span>
                    </div>
                    <h2 id="google-review-cta-heading" class="google-review-cta-title"></h2>
                    <p class="google-review-cta-desc"></p>
                    <p class="google-review-cta-desc"></p>
                    <p class="google-review-cta-support"></p>
                </div>
                <div class="google-review-cta-action">
                    <a class="google-review-cta-btn" target="_blank" rel="noopener noreferrer">
                        <i class="fa-solid fa-pen-to-square" aria-hidden="true"></i>
                        <span></span>
                    </a>
                </div>
            </div>
        `;

        section.querySelector('.google-review-cta-title').textContent = config.heading;
        const descEls = section.querySelectorAll('.google-review-cta-desc');
        descEls[0].textContent = config.paragraphs[0];
        descEls[1].textContent = config.paragraphs[1];
        section.querySelector('.google-review-cta-support').textContent = config.supportingText;

        const btn = section.querySelector('.google-review-cta-btn');
        btn.href = config.reviewUrl;
        btn.querySelector('span').textContent = config.buttonText;
        btn.addEventListener('click', () => {
            trackEvent('google_review_cta_click', {
                destination: config.reviewUrl,
                source_page: window.location.pathname
            });
        });

        return section;
    }

    if (isBlogArticlePage && !document.getElementById('google-review-cta')) {
        const reviewCTA = createGoogleReviewCTA(GOOGLE_REVIEW_CONFIG);
        const relatedSection = document.querySelector('.related-articles-section');
        const articleLayout = document.querySelector('.article-layout');
        const footer = document.querySelector('footer');

        if (relatedSection && relatedSection.parentNode) {
            relatedSection.parentNode.insertBefore(reviewCTA, relatedSection);
        } else if (articleLayout && articleLayout.parentNode) {
            articleLayout.parentNode.insertBefore(reviewCTA, articleLayout.nextSibling);
        } else if (footer && footer.parentNode) {
            footer.parentNode.insertBefore(reviewCTA, footer);
        }
    }
});
