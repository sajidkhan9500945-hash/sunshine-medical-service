/* =========================================================
   SUN SHINE MEDICAL SERVICE — SHARED JAVASCRIPT
   ========================================================= */
(function () {
  'use strict';

  /* ---------------------------------------------------------
     1. HEADER SHADOW ON SCROLL
  --------------------------------------------------------- */
  const header = document.getElementById('siteHeader');
  if (header) {
    const onScroll = () => {
      if (window.scrollY > 8) header.classList.add('scrolled');
      else header.classList.remove('scrolled');
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------------------------------------------------------
     2. MOBILE NAVIGATION TOGGLE
  --------------------------------------------------------- */
  const navToggle = document.getElementById('navToggle');
  const mainNav = document.querySelector('.main-nav');

  if (navToggle && mainNav) {
    navToggle.addEventListener('click', () => {
      const isOpen = mainNav.classList.toggle('open');
      navToggle.classList.toggle('open', isOpen);
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    // Close menu when a nav link is clicked
    mainNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mainNav.classList.remove('open');
        navToggle.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });

    // Close menu on outside click
    document.addEventListener('click', (e) => {
      if (!mainNav.classList.contains('open')) return;
      if (mainNav.contains(e.target) || navToggle.contains(e.target)) return;
      mainNav.classList.remove('open');
      navToggle.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    });

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mainNav.classList.contains('open')) {
        mainNav.classList.remove('open');
        navToggle.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ---------------------------------------------------------
     3. FOOTER YEAR
  --------------------------------------------------------- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------------------------------------------------------
     4. SCROLL REVEAL ANIMATIONS
  --------------------------------------------------------- */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('visible'));
  }

  /* ---------------------------------------------------------
     5. PRODUCT CATALOG — SEARCH + CATEGORY FILTERS
     (Only runs on products.html)
  --------------------------------------------------------- */
  const productSearch = document.getElementById('productSearch');
  const chips = document.querySelectorAll('.chip');
  const productCards = document.querySelectorAll('.product-card');
  const categorySections = document.querySelectorAll('.catalog-category');
  const resultsCount = document.getElementById('resultsCount');
  const noResults = document.getElementById('noResults');

  if (productSearch && productCards.length) {
    let activeFilter = 'all';
    let searchTerm = '';

    // Normalise text for search matching
    const normalise = (str) =>
      (str || '')
        .toLowerCase()
        .replace(/\s+/g, ' ')
        .trim();

    function applyFilters() {
      let visibleCount = 0;

      // Show / hide individual product cards
      productCards.forEach((card) => {
        const name = normalise(card.dataset.name || '');
        const text = normalise(card.textContent || '');
        const cat = (card.dataset.cat || '').toLowerCase();

        const matchesCategory = activeFilter === 'all' || cat === activeFilter;
        const matchesSearch =
          searchTerm === '' ||
          name.includes(searchTerm) ||
          text.includes(searchTerm);

        const show = matchesCategory && matchesSearch;
        card.hidden = !show;
        if (show) visibleCount++;
      });

      // Hide empty category sections
      categorySections.forEach((section) => {
        const cardsInSection = section.querySelectorAll('.product-card');
        const hasVisible = Array.from(cardsInSection).some((c) => !c.hidden);
        section.hidden = !hasVisible;
      });

      // Update results count
      if (resultsCount) {
        resultsCount.textContent =
          visibleCount + (visibleCount === 1 ? ' product found' : ' products found');
      }

      // Toggle "no results" message
      if (noResults) {
        noResults.hidden = visibleCount !== 0;
      }
    }

    // Search input
    productSearch.addEventListener('input', (e) => {
      searchTerm = normalise(e.target.value);
      applyFilters();
    });

    // Category chip buttons
    chips.forEach((chip) => {
      chip.addEventListener('click', () => {
        chips.forEach((c) => c.classList.remove('active'));
        chip.classList.add('active');
        activeFilter = (chip.dataset.filter || 'all').toLowerCase();
        applyFilters();
      });
    });

    // Initial run
    applyFilters();

    // Deep-link support: /products.html#cat-icu selects that category
    const hash = window.location.hash.replace('#', '');
    if (hash) {
      const matchingChip = document.querySelector(`.chip[data-filter="${hash.replace('cat-', '')}"]`);
      if (matchingChip) matchingChip.click();
    }
  }

  /* ---------------------------------------------------------
     6. CONTACT FORM VALIDATION
     (Only runs on contact.html)
     NOTE: This form does NOT send email or messages.
     It validates fields and gives clear user feedback.
  --------------------------------------------------------- */
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    const formResult = document.getElementById('formResult');

    const fields = {
      fullName: { el: document.getElementById('fullName'), label: 'Full Name' },
      phone: { el: document.getElementById('phone'), label: 'Phone Number' },
      email: { el: document.getElementById('email'), label: 'Email Address' },
      organization: { el: document.getElementById('organization'), label: 'Hospital / Organization Name' },
      interest: { el: document.getElementById('interest'), label: 'Product or Service' },
      message: { el: document.getElementById('message'), label: 'Message' }
    };

    function setError(field, message) {
      const group = field.el.closest('.form-group');
      const errorEl = document.querySelector(`[data-error-for="${field.el.id}"]`);
      if (group) group.classList.toggle('invalid', Boolean(message));
      if (errorEl) errorEl.textContent = message || '';
    }

function validatePhone(value) {
  // Accept digits, spaces, dashes, parentheses and optional leading +
  const cleaned = value.replace(/[\s\-()]/g, '');
  return /^\+?\d{7,15}$/.test(cleaned);
}




function validateEmail(value) {
  if (!value) return true; // Optional field
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
}

// Sun Shine Medical Service official email
const businessEmail = 'sunshinesystem@gmail.com';

function validateForm() {
  let isValid = true;

  // Full name (required, min 2 characters)
  const nameVal = fields.fullName.el.value.trim();

  if (!nameVal) {
    setError(fields.fullName, 'Please enter your full name.');
    isValid = false;
  } else if (nameVal.length < 2) {
    setError(fields.fullName, 'Name must be at least 2 characters.');
    isValid = false;
  } else {
    setError(fields.fullName, '');
  }


      // Phone (required, valid format)
      const phoneVal = fields.phone.el.value.trim();
      if (!phoneVal) {
        setError(fields.phone, 'Please enter your phone number.');
        isValid = false;
      } else if (!validatePhone(phoneVal)) {
        setError(fields.phone, 'Enter a valid phone number (7–15 digits).');
        isValid = false;
      } else {
        setError(fields.phone, '');
      }

      // Email (optional, valid if provided)
      const emailVal = fields.email.el.value.trim();
      if (!validateEmail(emailVal)) {
        setError(fields.email, 'Enter a valid email address.');
        isValid = false;
      } else {
        setError(fields.email, '');
      }

      // Organization (optional — no validation error needed)
      setError(fields.organization, '');

      // Interest (required)
      if (!fields.interest.el.value) {
        setError(fields.interest, 'Please select a product or service.');
        isValid = false;
      } else {
        setError(fields.interest, '');
      }

      // Message (required, min 10 characters)
      const messageVal = fields.message.el.value.trim();
      if (!messageVal) {
        setError(fields.message, 'Please enter your message.');
        isValid = false;
      } else if (messageVal.length < 10) {
        setError(fields.message, 'Please provide at least 10 characters.');
        isValid = false;
      } else {
        setError(fields.message, '');
      }

      return isValid;
    }

    // Live error clearing on input
    Object.values(fields).forEach((field) => {
      if (!field.el) return;
      field.el.addEventListener('input', () => {
        const group = field.el.closest('.form-group');
        if (group && group.classList.contains('invalid')) {
          setError(field, '');
        }
      });
      field.el.addEventListener('change', () => {
        const group = field.el.closest('.form-group');
        if (group && group.classList.contains('invalid')) {
          setError(field, '');
        }
      });
    });

    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      if (formResult) {
        formResult.className = 'form-result';
        formResult.textContent = '';
      }

      const isValid = validateForm();

      if (!isValid) {
        if (formResult) {
          formResult.classList.add('show', 'error');
          formResult.textContent =
            'Please correct the highlighted fields before submitting.';
        }
        const firstInvalid = contactForm.querySelector('.form-group.invalid input, .form-group.invalid select, .form-group.invalid textarea');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      // Build a WhatsApp message from the form data (no server needed)
      const name = fields.fullName.el.value.trim();
      const phone = fields.phone.el.value.trim();
      const email = fields.email.el.value.trim();
      const org = fields.organization.el.value.trim();
      const interest = fields.interest.el.value;
      const message = fields.message.el.value.trim();

      const waText =
        'New Inquiry — Sun Shine Medical Service%0A' +
        'Name: ' + encodeURIComponent(name) + '%0A' +
        'Phone: ' + encodeURIComponent(phone) + '%0A' +
        (email ? 'Email: ' + encodeURIComponent(email) + '%0A' : '') +
        (org ? 'Organization: ' + encodeURIComponent(org) + '%0A' : '') +
        'Interest: ' + encodeURIComponent(interest) + '%0A' +
        'Message: ' + encodeURIComponent(message);

      if (formResult) {
        formResult.classList.add('show', 'success');
        formResult.innerHTML =
          '✅ <strong>Your inquiry is ready.</strong><br>' +
          'This form does not send messages automatically. ' +
          'Please continue by contacting us directly:<br><br>' +
          '<a class="btn btn-whatsapp btn-sm" target="_blank" rel="noopener" href="https://wa.me/923159541437?text=' + waText + '">💬 Send via WhatsApp</a> ' +
          '<a class="btn btn-primary btn-sm" href="tel:+923159541437">📞 Call 0315 9541437</a>';
      }

      contactForm.reset();

      // Clear any leftover validation styling
      Object.values(fields).forEach((field) => setError(field, ''));
    });
  }
})();



/* =========================================
   ABOUT HERO ENTRANCE ANIMATION
========================================= */

document.addEventListener("DOMContentLoaded", function () {
    const aboutHero = document.querySelector(".about-hero");

    if (aboutHero) {
        requestAnimationFrame(function () {
            aboutHero.classList.add("is-ready");
        });
    }
});
