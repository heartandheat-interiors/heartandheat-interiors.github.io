/* Heart & Heat Interiors – site script (header, menu, room concepts, enquiry form, language switch) */
(() => {
  'use strict';

  const FORM_ENDPOINT = 'https://formspree.io/f/mppdlklo';
  const lang = document.documentElement.lang === 'en' ? 'en' : 'de';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const header = document.querySelector('.site-header');

  /* ---------- Header state ---------- */
  if (header) {
    const update = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('pageshow', update);
    update();
  }

  /* ---------- Mobile menu ---------- */
  const menu = document.querySelector('.menu-button');
  const nav = document.querySelector('.mobile-nav');
  if (menu && nav) {
    const label = menu.querySelector('.sr-only');
    const text = open => lang === 'en' ? (open ? 'Close menu' : 'Open menu') : (open ? 'Menü schließen' : 'Menü öffnen');
    const setOpen = open => {
      menu.setAttribute('aria-expanded', String(open));
      label.textContent = text(open);
      nav.classList.toggle('open', open);
    };
    menu.addEventListener('click', () => setOpen(menu.getAttribute('aria-expanded') !== 'true'));
    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setOpen(false)));
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && nav.classList.contains('open')) {
        setOpen(false);
        menu.focus();
      }
    });
    document.addEventListener('click', event => {
      if (nav.classList.contains('open') && !nav.contains(event.target) && !menu.contains(event.target)) setOpen(false);
    });
  }

  /* ---------- Room concepts ---------- */
  const overview = document.querySelector('.category-overview');
  const detail = document.querySelector('#category-detail');
  const circles = [...document.querySelectorAll('.category-circle')];
  if (overview && detail && circles.length) {
    const backButton = detail.querySelector('button.overview-button');
    const articles = [...detail.querySelectorAll('[data-detail]')];
    let selected = null;
    let operation = 0;

    const clearImageNames = () => document.querySelectorAll('.category-circle img,[data-detail] img')
      .forEach(img => { img.style.viewTransitionName = 'none'; });

    const animate = () => {
      if (reduced.matches) return;
      const visible = detail.hidden ? overview : detail;
      visible.getAnimations().forEach(animation => animation.cancel());
      visible.animate([{ opacity: .35 }, { opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.22,.7,.25,1)' });
      if (!detail.hidden) {
        const image = detail.querySelector('[data-detail]:not([hidden]) img');
        image?.animate([{ clipPath: 'inset(0 round 42%)' }, { clipPath: 'inset(0 round 0%)' }],
          { duration: 600, easing: 'cubic-bezier(.22,.7,.25,1)' });
      }
    };

    /* Keep the opened concept (or the restored overview) in view below the fixed header. */
    const bringIntoView = element => {
      const top = element.getBoundingClientRect().top;
      const offset = (header?.offsetHeight || 0) + 16;
      if (top < offset || top > window.innerHeight * .6) {
        window.scrollTo({ top: window.scrollY + top - offset, behavior: reduced.matches ? 'auto' : 'smooth' });
      }
    };

    const open = button => {
      const thisOperation = ++operation;
      selected = button;
      const id = button.dataset.category;
      clearImageNames();
      button.querySelector('img').style.viewTransitionName = 'category-image';
      circles.forEach(b => b.setAttribute('aria-expanded', String(b === button)));
      overview.hidden = true;
      detail.hidden = false;
      articles.forEach(article => {
        const isOpen = article.dataset.detail === id;
        article.hidden = !isOpen;
        article.querySelector('img').style.viewTransitionName = isOpen ? 'category-image' : 'none';
      });
      animate();
      if (thisOperation === operation) {
        detail.focus({ preventScroll: true });
        bringIntoView(detail);
      }
      updateLanguageLinks();
    };

    const close = () => {
      const thisOperation = ++operation;
      const returnTarget = selected || circles[0];
      detail.hidden = true;
      overview.hidden = false;
      articles.forEach(article => { article.hidden = true; article.querySelector('img').style.viewTransitionName = 'none'; });
      circles.forEach(button => button.setAttribute('aria-expanded', 'false'));
      selected = null;
      animate();
      if (thisOperation === operation) {
        clearImageNames();
        returnTarget.focus({ preventScroll: true });
        bringIntoView(overview);
      }
      updateLanguageLinks();
    };

    circles.forEach(button => button.addEventListener('click', () => open(button)));
    backButton?.addEventListener('click', close);
    detail.addEventListener('keydown', event => {
      if (event.key === 'Escape') { event.preventDefault(); close(); }
    });

  }

  /* ---------- Enquiry form ---------- */
  const form = document.querySelector('form.contact-form');
  if (form) {
    const confirmation = document.querySelector('.enquiry-confirmation');
    const button = form.querySelector('.form-button');
    const status = form.querySelector('.form-status');
    const availability = form.querySelector('.form-availability');
    const copy = lang === 'en' ? {
      required: 'Please complete this field.', email: 'Please enter a valid email address.',
      consent: 'Please agree to your details being used to respond to your enquiry.',
      invalid: 'Please check the highlighted fields.', sending: 'Sending your enquiry…',
      failed: 'Your enquiry could not be sent. Your details are still here. Please try again or email us directly.',
      subject: 'Website enquiry · Heart & Heat Interiors'
    } : {
      required: 'Bitte füllen Sie dieses Feld aus.', email: 'Bitte geben Sie eine gültige E-Mail-Adresse ein.',
      consent: 'Bitte stimmen Sie der Verwendung Ihrer Angaben für diese Anfrage zu.',
      invalid: 'Bitte prüfen Sie die markierten Felder.', sending: 'Ihre Anfrage wird gesendet…',
      failed: 'Ihre Anfrage konnte nicht gesendet werden. Ihre Eingaben sind erhalten. Bitte versuchen Sie es erneut oder schreiben Sie uns direkt.',
      subject: 'Website-Anfrage · Heart & Heat Interiors'
    };
    const fields = [...form.querySelectorAll('label input, label select, label textarea')].filter(field => field.name !== '_gotcha');
    let sending = false;

    const fieldError = field => {
      if (!field.required) return '';
      if (field.type === 'checkbox') return field.checked ? '' : copy.consent;
      if (!field.value.trim()) return copy.required;
      return field.validity.typeMismatch ? copy.email : '';
    };
    const showError = (field, message) => {
      document.getElementById(field.id + '-error').textContent = message;
      if (message) field.setAttribute('aria-invalid', 'true');
      else field.removeAttribute('aria-invalid');
    };

    for (const field of fields) {
      field.id = 'contact-' + field.name;
      const label = field.closest('label').querySelector('span');
      label.id = field.id + '-label';
      field.setAttribute('aria-labelledby', label.id);
      const error = document.createElement('span');
      error.className = 'field-error';
      error.id = field.id + '-error';
      field.setAttribute('aria-describedby', error.id);
      field.closest('label').append(error);
      field.addEventListener('input', () => {
        if (field.hasAttribute('aria-invalid')) showError(field, fieldError(field));
      });
    }

    const setAvailable = available => {
      button.disabled = !available;
      button.setAttribute('aria-disabled', String(!available));
    };
    availability.hidden = true;
    setAvailable(true);

    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (sending) return;
      let first = null;
      for (const field of fields) {
        const error = fieldError(field);
        showError(field, error);
        if (error && !first) first = field;
      }
      if (first) {
        status.textContent = copy.invalid;
        first.focus();
        return;
      }
      const data = new FormData(form);
      if (!data.get('cf-turnstile-response')) {
        status.textContent = lang === 'en'
          ? 'Please complete the security check. If it does not load, email contact@heartandheat-interiors.com.'
          : 'Bitte schließen Sie die Sicherheitsprüfung ab. Falls sie nicht lädt, schreiben Sie an contact@heartandheat-interiors.com.';
        return;
      }
      sending = true;
      setAvailable(false);
      status.textContent = copy.sending;
      form.setAttribute('aria-busy', 'true');
      data.set('consent', form.querySelector('.checkbox > span').textContent);
      data.set('language', lang === 'en' ? 'English' : 'Deutsch');
      data.set('_subject', copy.subject);
      try {
        const response = await fetch(FORM_ENDPOINT, {
          method: 'POST', body: data, headers: { Accept: 'application/json' },
          credentials: 'omit', referrerPolicy: 'origin', signal: AbortSignal.timeout(25000)
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok || result.ok !== true) throw new Error('unaccepted');
        form.hidden = true;
        confirmation.hidden = false;
        confirmation.focus({ preventScroll: true });
        if (confirmation.getBoundingClientRect().top < 0) confirmation.scrollIntoView({ block: 'center' });
        form.reset();
      } catch {
        status.textContent = copy.failed;
        window.turnstile?.reset(form.querySelector('.cf-turnstile'));
      } finally {
        form.removeAttribute('aria-busy');
        sending = false;
        setAvailable(true);
      }
    });
  }

  /* ---------- "Discuss your space" in a room concept preselects it in the form ---------- */
  const conceptSelect = document.querySelector('select[name="stilwelt"]');
  if (conceptSelect) {
    document.querySelectorAll('[data-detail] .discuss-link').forEach(link => link.addEventListener('click', () => {
      const name = link.closest('[data-detail]').querySelector('h3')?.textContent.trim();
      if ([...conceptSelect.options].some(option => option.value === name || option.text === name)) conceptSelect.value = name;
    }));
  }

  /* ---------- Language switch: keep the visitor's section and open room concept ---------- */
  const links = [...document.querySelectorAll('.language-switch a')];
  links.forEach(link => { link.dataset.base = link.getAttribute('href'); });
  const sections = [...document.querySelectorAll('main section[id]')];
  let requestedSection = location.hash;
  window.addEventListener('hashchange', () => { requestedSection = location.hash; updateLanguageLinks(); });
  document.querySelectorAll('a[href^="#"]').forEach(anchor => anchor.addEventListener('click', () => { requestedSection = anchor.hash; }));
  ['wheel', 'touchmove'].forEach(type => window.addEventListener(type, () => { requestedSection = ''; }, { passive: true }));
  window.addEventListener('keydown', event => {
    if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key)) requestedSection = '';
  });

  function updateLanguageLinks() {
    const open = document.querySelector('.category-circle[aria-expanded="true"]');
    const offset = (header?.offsetHeight || 0) + 24;
    const current = sections.filter(section => section.getBoundingClientRect().top <= offset).at(-1);
    let hash = requestedSection || (current && current.id !== 'top' ? '#' + current.id : '');
    for (const link of links) {
      if (link.getAttribute('aria-current') === 'page') continue;
      const query = open ? '?concept=' + open.dataset.category : '';
      link.setAttribute('href', link.dataset.base.split('#')[0] + query + (sections.length ? hash : ''));
    }
  }
  links.forEach(link => ['focus', 'pointerdown', 'click'].forEach(type => link.addEventListener(type, updateLanguageLinks)));
  window.addEventListener('pageshow', updateLanguageLinks);
  updateLanguageLinks();

  /* Open a room concept requested via ?concept= (used by the language switch). */
  const requested = new URL(location.href).searchParams.get('concept');
  document.querySelector(`.category-circle[data-category="${CSS.escape(requested || '')}"]`)?.click();
})();
