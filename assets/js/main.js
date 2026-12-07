(function () {
  'use strict';

  var WHATSAPP_NUMBER = '2348031597317';
  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  /* ---------------------------------------------------------
     Header scroll state
     --------------------------------------------------------- */
  var header = document.getElementById('site-header');

  function updateHeader() {
    if (!header) return;
    header.classList.toggle('scrolled', window.scrollY > 8);
  }

  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  /* ---------------------------------------------------------
     Mobile navigation
     --------------------------------------------------------- */
  var nav = document.getElementById('primary-nav');
  var navToggle = document.getElementById('nav-toggle');
  var navBackdrop = document.getElementById('nav-backdrop');
  var navQuery = window.matchMedia('(max-width: 920px)');

  function setNav(open) {
    if (!nav || !navToggle) return;
    nav.classList.toggle('open', open);
    document.body.classList.toggle('nav-open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }

  if (nav && navToggle) {
    navToggle.addEventListener('click', function () {
      setNav(!nav.classList.contains('open'));
    });

    if (navBackdrop) {
      navBackdrop.addEventListener('click', function () {
        setNav(false);
      });
    }

    nav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setNav(false);
      });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && nav.classList.contains('open')) {
        setNav(false);
        navToggle.focus();
      }
    });

    function closeAtDesktop() {
      if (!navQuery.matches) setNav(false);
    }

    if (navQuery.addEventListener) {
      navQuery.addEventListener('change', closeAtDesktop);
    } else if (navQuery.addListener) {
      navQuery.addListener(closeAtDesktop);
    }
  }

  /* ---------------------------------------------------------
     Reveal on scroll
     --------------------------------------------------------- */
  var revealElements = document.querySelectorAll('[data-reveal]');

  if (!('IntersectionObserver' in window) || prefersReducedMotion) {
    revealElements.forEach(function (element) {
      element.classList.add('in');
    });
  } else {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    revealElements.forEach(function (element) {
      revealObserver.observe(element);
    });
  }

  /* ---------------------------------------------------------
     FAQ accordion
     --------------------------------------------------------- */
  document.querySelectorAll('.faq-item').forEach(function (item) {
    var question = item.querySelector('.faq-q');
    if (!question) return;

    question.addEventListener('click', function () {
      var willOpen = !item.classList.contains('open');

      document.querySelectorAll('.faq-item.open').forEach(function (other) {
        if (other !== item) {
          other.classList.remove('open');
          var otherQuestion = other.querySelector('.faq-q');
          if (otherQuestion) otherQuestion.setAttribute('aria-expanded', 'false');
        }
      });

      item.classList.toggle('open', willOpen);
      question.setAttribute('aria-expanded', String(willOpen));
    });
  });

  /* ---------------------------------------------------------
     Project filters
     --------------------------------------------------------- */
  var filterButtons = document.querySelectorAll('.filter-btn');
  var projectCards = document.querySelectorAll('.project-card');

  filterButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      var filter = button.getAttribute('data-filter');

      filterButtons.forEach(function (other) {
        var active = other === button;
        other.classList.toggle('active', active);
        other.setAttribute('aria-pressed', String(active));
      });

      projectCards.forEach(function (card) {
        var show =
          filter === 'all' || card.getAttribute('data-category') === filter;
        card.classList.toggle('is-hidden', !show);
        if (show) card.classList.add('in');
      });
    });
  });

  /* ---------------------------------------------------------
     Product "Get a price" buttons
     --------------------------------------------------------- */
  document.querySelectorAll('.product-cta').forEach(function (button) {
    button.addEventListener('click', function () {
      var product = button.getAttribute('data-product');
      var productSelect = document.getElementById('c-product');

      if (productSelect && product) {
        var match = Array.prototype.slice
          .call(productSelect.options)
          .find(function (option) {
            return option.textContent.trim() === product.trim();
          });

        if (match) {
          productSelect.value = match.value;
          productSelect.dispatchEvent(new Event('change', { bubbles: true }));
        }
      }

      var contact = document.getElementById('contact');
      if (contact) {
        contact.scrollIntoView({
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
          block: 'start'
        });
      }
    });
  });

  /* ---------------------------------------------------------
     Forms -> WhatsApp
     --------------------------------------------------------- */
  function digitsOnly(value) {
    return value.replace(/\D/g, '');
  }

  function setStatus(form, message, type) {
    var status = form.querySelector('.form-status');

    if (!status) {
      status = document.createElement('p');
      status.className = 'form-status';
      status.setAttribute('role', 'status');
      status.setAttribute('aria-live', 'polite');
      form.appendChild(status);
    }

    status.textContent = message;
    status.classList.toggle('is-error', type === 'error');
    status.classList.toggle('is-success', type === 'success');
  }

  function validateForm(form) {
    var firstInvalid = null;

    form.querySelectorAll('input, select, textarea').forEach(function (field) {
      var wrapper = field.closest('.field');
      var value = (field.value || '').trim();
      var invalid = false;

      if (field.required && !value) {
        invalid = true;
      } else if (field.type === 'email' && value && !emailPattern.test(value)) {
        invalid = true;
      } else if (field.type === 'tel' && value && digitsOnly(value).length < 7) {
        invalid = true;
      }

      if (wrapper) wrapper.classList.toggle('invalid', invalid);
      if (invalid && !firstInvalid) firstInvalid = field;
    });

    if (firstInvalid) {
      firstInvalid.focus();
      firstInvalid.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'center'
      });
    }

    return !firstInvalid;
  }

  function valueOf(form, name) {
    var field = form.elements.namedItem(name);
    return field && field.value ? field.value.trim() : '';
  }

  function buildMessage(form, isHero) {
    var lines = ['Hello Zobatech, I would like a quote.'];
    var labels = isHero
      ? [
          ['Product', 'product'],
          ['Gauge', 'gauge'],
          ['Project location', 'location'],
          ['Phone / WhatsApp', 'phone']
        ]
      : [
          ['Name', 'name'],
          ['Phone / WhatsApp', 'phone'],
          ['Email', 'email'],
          ['Product', 'product'],
          ['Project location', 'location'],
          ['Project details', 'message']
        ];

    labels.forEach(function (pair) {
      var value = valueOf(form, pair[1]);
      if (value) lines.push(pair[0] + ': ' + value);
    });

    return lines.join('\n');
  }

  document.querySelectorAll('form[data-form]').forEach(function (form) {
    var isHero = form.getAttribute('data-form') === 'hero';

    form.addEventListener('input', function (event) {
      var wrapper = event.target.closest('.field');
      if (wrapper) wrapper.classList.remove('invalid');
    });

    form.addEventListener('change', function (event) {
      var wrapper = event.target.closest('.field');
      if (wrapper) wrapper.classList.remove('invalid');
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();

      if (!validateForm(form)) {
        setStatus(form, 'Please fill in the highlighted fields.', 'error');
        return;
      }

      var message = buildMessage(form, isHero);
      var url =
        'https://wa.me/' +
        WHATSAPP_NUMBER +
        '?text=' +
        encodeURIComponent(message);

      setStatus(form, 'Opening WhatsApp with your details…', 'success');

      var opened = window.open(url, '_blank', 'noopener');

      if (!opened) {
        window.location.href = url;
      }
    });
  });

  /* ---------------------------------------------------------
     Current year
     --------------------------------------------------------- */
  var year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
