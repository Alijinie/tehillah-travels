/* Tehillah Travels — single-page app behaviour (vanilla JS, no build step) */
(function () {
  'use strict';

  const DATA = window.TEHILLAH_DATA || { safaris: [], rwenzori: [], gallery: [] };
  const CONTACT = {
    whatsappNumber: '256774147056',
    phoneDisplay: '+256 774 147 056',
    phoneHref: 'tel:+256774147056',
    email: 'info@tehillahtravels.com'
  };
  const ENQUIRY_TYPES = {
    general: 'General Inquiry',
    lodge: 'Lodge Reservation',
    safari: 'Safari Experience',
    rwenzori: 'Rwenzori Expedition',
    group: 'Group Booking',
    dining: 'Dining Info',
    feedback: 'Feedback'
  };
  const TABS = ['home', 'lodge', 'safaris', 'about'];
  const HASH_ROUTES = {
    '#rwenzori': { tab: 'safaris', view: 'rwenzori', anchor: 'rwenzori' },
    '#rwenzori-routes': { tab: 'safaris', view: 'rwenzori', anchor: 'rwenzori-routes' },
    '#safari-packages': { tab: 'safaris', view: 'packages', anchor: 'safari-packages' },
    '#gallery': { tab: 'lodge', anchor: 'gallery' },
    '#cottages': { tab: 'lodge', anchor: 'cottages' },
    '#experiences': { tab: 'lodge', anchor: 'experiences' },
    '#contact': { tab: 'about', anchor: 'contact' },
    '#enquiry-section': { tab: 'about', anchor: 'enquiry-section' },
    '#wildlife': { tab: 'lodge', anchor: 'wildlife' },
    '#farm-experiences': { tab: 'lodge', anchor: 'farm-experiences' },
    '#tours': { tab: 'lodge', anchor: 'experiences' }
  };
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const $ = (id) => document.getElementById(id);
  const esc = (value) => String(value == null ? '' : value).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
  const ico = (name, cls) => `<i data-lucide="${name}" class="${cls || 'w-4 h-4'}"></i>`;

  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      try { window.lucide.createIcons(); } catch (err) { /* icons are decorative */ }
    }
  }

  function haptic(ms) {
    try {
      if (navigator.vibrate) navigator.vibrate(ms || 8);
    } catch (err) { /* ignore */ }
  }

  let toastTimer = null;
  function triggerToast(msg) {
    const banner = $('toast-banner');
    const message = $('toast-message');
    if (!banner || !message) return;
    message.textContent = msg;
    banner.classList.remove('hidden');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => banner.classList.add('hidden'), 3200);
  }

  /* ------------------------------------------------------------------ */
  /* Body scroll lock                                                    */
  /* ------------------------------------------------------------------ */
  let bodyScrollLocks = 0;
  let bodyOverflowBeforeLock = '';
  let bodyPaddingRightBeforeLock = '';
  function lockBodyScroll() {
    if (bodyScrollLocks === 0) {
      bodyOverflowBeforeLock = document.body.style.overflow;
      bodyPaddingRightBeforeLock = document.body.style.paddingRight;
      const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
      if (scrollbarWidth > 0) document.body.style.paddingRight = `${scrollbarWidth}px`;
      document.body.style.overflow = 'hidden';
    }
    bodyScrollLocks += 1;
  }
  function unlockBodyScroll() {
    if (bodyScrollLocks === 0) return;
    bodyScrollLocks -= 1;
    if (bodyScrollLocks === 0) {
      document.body.style.overflow = bodyOverflowBeforeLock || '';
      document.body.style.paddingRight = bodyPaddingRightBeforeLock || '';
    }
  }

  /* ------------------------------------------------------------------ */
  /* Mobile drawer                                                       */
  /* ------------------------------------------------------------------ */
  let isMobileMenuOpen = false;
  function toggleMobileMenu() {
    if (isMobileMenuOpen) { closeMobileMenu(); return; }
    const drawer = $('mobile-drawer');
    const scrim = $('drawer-scrim');
    const toggle = $('mobile-menu-toggle');
    if (!drawer) return;
    isMobileMenuOpen = true;
    drawer.classList.add('open');
    drawer.style.transform = 'translateX(0)';
    drawer.removeAttribute('inert');
    drawer.setAttribute('aria-hidden', 'false');
    if (scrim) scrim.classList.remove('hidden');
    requestAnimationFrame(() => {
      if (scrim) { scrim.classList.add('open'); scrim.style.opacity = '1'; }
    });
    lockBodyScroll();
    if (toggle) {
      toggle.setAttribute('aria-expanded', 'true');
      toggle.querySelector('.menu-icon')?.classList.add('hidden');
      toggle.querySelector('.close-icon')?.classList.remove('hidden');
    }
    setTimeout(() => drawer.querySelector('a,button')?.focus({ preventScroll: true }), 80);
    haptic(8);
  }

  function closeMobileMenu() {
    if (!isMobileMenuOpen) return;
    const drawer = $('mobile-drawer');
    const scrim = $('drawer-scrim');
    const toggle = $('mobile-menu-toggle');
    isMobileMenuOpen = false;
    if (drawer) {
      drawer.classList.remove('open');
      drawer.style.transform = 'translateX(-105%)';
      drawer.setAttribute('inert', '');
      drawer.setAttribute('aria-hidden', 'true');
    }
    if (scrim) {
      scrim.classList.remove('open');
      scrim.style.opacity = '0';
      setTimeout(() => { if (!isMobileMenuOpen && scrim) scrim.classList.add('hidden'); }, 300);
    }
    unlockBodyScroll();
    if (toggle) {
      toggle.setAttribute('aria-expanded', 'false');
      toggle.querySelector('.menu-icon')?.classList.remove('hidden');
      toggle.querySelector('.close-icon')?.classList.add('hidden');
      if (document.contains(toggle) && toggle.offsetParent !== null) toggle.focus({ preventScroll: true });
    }
  }

  /* ------------------------------------------------------------------ */
  /* Tabs and routing                                                    */
  /* ------------------------------------------------------------------ */
  let currentTab = 'home';
  let currentSafariView = 'packages';

  function syncNavState(tabId) {
    document.querySelectorAll('[data-tab-link]').forEach((el) => {
      const isActive = el.dataset.tabLink === tabId;
      const isNavStyle = el.classList.contains('nav-pill') || el.classList.contains('m3-drawer-item') || el.classList.contains('bottom-nav-btn');
      if (isNavStyle) {
        el.classList.toggle('is-active', isActive);
        if (isActive) el.setAttribute('aria-current', 'page');
        else el.removeAttribute('aria-current');
      }
    });
  }

  function switchTab(tabId, opts) {
    opts = opts || {};
    if (!TABS.includes(tabId)) tabId = 'home';
    closeMobileMenu();
    document.querySelectorAll('.tab-content').forEach((el) => el.classList.add('hidden'));
    const target = $('tab-' + tabId);
    if (target) target.classList.remove('hidden');
    currentTab = tabId;
    if (tabId === 'safaris' && opts.view) {
      setSafariView(opts.view, { updateHash: false });
    } else if (tabId === 'safaris' && !opts.keepView) {
      setSafariView('packages', { updateHash: false });
    }
    syncNavState(tabId);
    if (opts.hash !== false && location.hash !== '#' + tabId) {
      try { history.replaceState(null, '', '#' + tabId); } catch (err) { /* ignore */ }
    }
    if (opts.scroll !== false) {
      const top = 0;
      try { window.scrollTo({ top, behavior: opts.instant ? 'auto' : (reducedMotion ? 'auto' : 'smooth') }); } catch (err) { window.scrollTo(0, top); }
    }
  }

  function targetHashFor(tab, anchor) {
    if (!anchor) return '#' + tab;
    return $(anchor) ? '#' + anchor : '#' + tab;
  }

  function navigateTo(opts) {
    opts = opts || {};
    const tab = TABS.includes(opts.tab) ? opts.tab : 'home';
    const view = tab === 'safaris' ? (opts.view || 'packages') : opts.view;
    switchTab(tab, { scroll: false, hash: false, view, keepView: !!view });
    const anchor = opts.anchor || null;
    const targetEl = anchor ? $(anchor) : null;
    if (anchor) {
      try { history.replaceState(null, '', targetHashFor(tab, anchor)); } catch (err) { /* ignore */ }
      if (targetEl) {
        setTimeout(() => {
          try { targetEl.scrollIntoView({ behavior: (reducedMotion || opts.instant) ? 'auto' : 'smooth', block: 'start' }); } catch (err) { targetEl.scrollIntoView(); }
        }, opts.instant ? 0 : 80);
      } else {
        window.scrollTo(0, 0);
      }
    } else {
      try { history.replaceState(null, '', '#' + tab); } catch (err) { /* ignore */ }
      try { window.scrollTo({ top: 0, behavior: (reducedMotion || opts.instant) ? 'auto' : 'smooth' }); } catch (err) { window.scrollTo(0, 0); }
    }
  }

  function handleHash(initial) {
    const hash = location.hash;
    if (!hash || hash === '#') {
      if (initial) switchTab('home', { scroll: false, hash: false, instant: true });
      return;
    }
    if (HASH_ROUTES[hash]) {
      const route = HASH_ROUTES[hash];
      navigateTo({ tab: route.tab, view: route.view || null, anchor: route.anchor || null, instant: !!initial });
      return;
    }
    if (hash === '#booking') {
      switchTab('home', { scroll: false, hash: false });
      openBookingModal(null, null);
      return;
    }
    const plain = hash.replace('#', '');
    if (TABS.includes(plain)) {
      navigateTo({ tab: plain, view: plain === 'safaris' ? 'packages' : null, instant: !!initial });
    }
  }

  /* ------------------------------------------------------------------ */
  /* Safaris & Rwenzori views                                            */
  /* ------------------------------------------------------------------ */
  function setSafariView(view, opts) {
    opts = opts || {};
    if (view !== 'packages' && view !== 'rwenzori') view = 'packages';
    currentSafariView = view;
    const packagesPanel = $('safari-packages-panel');
    const rwenzoriPanel = $('rwenzori-panel');
    if (packagesPanel) packagesPanel.classList.toggle('hidden', view !== 'packages');
    if (rwenzoriPanel) rwenzoriPanel.classList.toggle('hidden', view !== 'rwenzori');
    document.querySelectorAll('.seg-tab[data-safari-view]').forEach((btn) => {
      const on = btn.dataset.safariView === view;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-selected', on ? 'true' : 'false');
      btn.setAttribute('tabindex', on ? '0' : '-1');
    });
    if (opts.updateHash !== false && currentTab === 'safaris') {
      try { history.replaceState(null, '', '#' + (view === 'rwenzori' ? 'rwenzori' : 'safaris')); } catch (err) { /* ignore */ }
    }
    if (opts.scrollTo) {
      const target = $(opts.scrollTo);
      if (target) {
        setTimeout(() => {
          try { target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' }); } catch (err) { target.scrollIntoView(); }
        }, 40);
      }
    }
  }

  function safariMessageFor(item) {
    return `Hello Tehillah Travels, I'd like to inquire about the ${item.title} (${item.duration}). Please share availability and pricing.`;
  }
  function rwenzoriMessageFor(item) {
    return `Hello Tehillah Travels, I'd like to inquire about the ${item.name} (${item.days}). Please share availability, pricing and what is included.`;
  }

  function renderSafariCards() {
    const wrap = $('safari-cards');
    if (!wrap) return;
    wrap.innerHTML = DATA.safaris.map((item) => {
      const search = [item.title, item.subtitle, item.description, item.category, item.duration, item.tag, (item.highlights || []).join(' ')].join(' ').toLowerCase();
      return `
      <article class="safari-card group bg-white rounded-3xl border border-black/5 native-shadow overflow-hidden flex flex-col" data-category="${esc(item.category)}" data-search="${esc(search)}" data-id="${esc(item.id)}">
        <div class="relative h-52 sm:h-56 overflow-hidden bg-line">
          <img src="${esc(item.image)}" alt="${esc(item.title)}" class="w-full h-full object-cover img-zoom" loading="lazy" decoding="async">
          <div class="absolute inset-0 bg-gradient-to-t from-brand-dark/65 via-brand-dark/5 to-transparent"></div>
          <div class="absolute top-4 left-4 right-4 flex flex-wrap gap-2">
            <span class="px-3 py-1 rounded-full bg-white/95 text-brand-deep text-[10px] font-bold uppercase tracking-wide">${esc(item.duration)}</span>
            <span class="px-3 py-1 rounded-full bg-brand text-white text-[10px] font-bold uppercase tracking-wide">${esc(item.tag)}</span>
          </div>
        </div>
        <div class="p-6 flex flex-col flex-1">
          <div class="eyebrow">${esc(item.category)}</div>
          <h3 class="font-serif text-[22px] sm:text-[24px] font-extrabold leading-tight mt-1">${esc(item.title)}</h3>
          <p class="text-[13px] italic text-brand-deep/65 mt-1.5">${esc(item.subtitle)}</p>
          <p class="text-[13px] text-black/60 leading-relaxed mt-3 clamp-4">${esc(item.description)}</p>
          <div class="mt-5 pt-4 border-t border-line flex flex-wrap gap-2 mt-auto">
            <button type="button" class="btn btn-primary h-10 px-4 text-[12px] flex-1 min-w-[130px]" data-detail-kind="safari" data-detail-id="${esc(item.id)}">${ico('compass', 'w-4 h-4')} View Details</button>
            <button type="button" class="btn btn-outline h-10 px-4 text-[12px] flex-1 min-w-[130px]" data-book-kind="safari" data-book-id="${esc(item.id)}">${ico('calendar-check', 'w-4 h-4 text-accent')} Book / Enquire</button>
          </div>
        </div>
      </article>`;
    }).join('');
    refreshIcons();
    applySafariFilters();
  }

  function renderRwenzoriCards() {
    const wrap = $('rwenzori-cards');
    if (!wrap) return;
    wrap.innerHTML = DATA.rwenzori.map((item) => `
      <article class="route-card group bg-white rounded-3xl border border-black/5 native-shadow overflow-hidden flex flex-col">
        <div class="relative h-48 overflow-hidden bg-line">
          <img src="${esc(item.image)}" alt="${esc(item.name)}" class="w-full h-full object-cover img-zoom" loading="lazy" decoding="async">
          <div class="absolute inset-0 bg-gradient-to-t from-brand-dark/65 via-brand-dark/5 to-transparent"></div>
          <div class="absolute top-4 left-4 flex flex-wrap gap-2">
            <span class="px-3 py-1 rounded-full bg-brand text-white text-[10px] font-bold uppercase tracking-wide">${esc(item.days)}</span>
            <span class="px-3 py-1 rounded-full bg-white/95 text-brand-deep text-[10px] font-bold uppercase tracking-wide">${esc(item.difficulty)}</span>
          </div>
        </div>
        <div class="p-6 flex flex-col flex-1">
          <div class="eyebrow">Rwenzori Route</div>
          <h3 class="font-serif text-[22px] font-extrabold leading-tight mt-1">${esc(item.name)}</h3>
          <p class="text-[13px] italic text-brand-deep/65 mt-1.5">${esc(item.tagline)}</p>
          <p class="text-[13px] text-black/60 leading-relaxed mt-3 clamp-4">${esc(item.summary)}</p>
          <div class="mt-4 rounded-2xl bg-mist border border-line px-4 py-3">
            <div class="text-[10px] font-bold tracking-[0.16em] uppercase text-accent">Highest point</div>
            <div class="text-[13px] font-bold text-brand-deep mt-1">${esc(item.maxAlt)}</div>
          </div>
          <div class="mt-5 pt-4 border-t border-line flex flex-wrap gap-2 mt-auto">
            <button type="button" class="btn btn-primary h-10 px-4 text-[12px] flex-1 min-w-[140px]" data-detail-kind="rwenzori" data-detail-id="${esc(item.id)}">${ico('map', 'w-4 h-4')} View Full Itinerary</button>
            <button type="button" class="btn btn-outline h-10 px-4 text-[12px] flex-1 min-w-[130px]" data-book-kind="rwenzori" data-book-id="${esc(item.id)}">${ico('calendar-check', 'w-4 h-4 text-accent')} Book This Route</button>
          </div>
        </div>
      </article>`).join('');
    refreshIcons();
  }

  let activeSafariFilter = 'all';

  function applySafariFilters() {
    const wrap = $('safari-cards');
    if (!wrap) return;
    const needle = ($('safari-search')?.value || '').trim().toLowerCase();
    let visible = 0;
    wrap.querySelectorAll('.safari-card').forEach((card) => {
      const matchesCategory = activeSafariFilter === 'all' || card.dataset.category === activeSafariFilter;
      const matchesSearch = !needle || (card.dataset.search || '').includes(needle);
      const show = matchesCategory && matchesSearch;
      card.classList.toggle('hidden', !show);
      if (show) visible += 1;
    });
    const empty = $('safari-empty');
    if (empty) empty.classList.toggle('hidden', visible !== 0);
    const count = $('safari-results-count');
    if (count) count.textContent = `${visible} ${visible === 1 ? 'journey' : 'journeys'}`;
  }

  /* ------------------------------------------------------------------ */
  /* Gallery                                                             */
  /* ------------------------------------------------------------------ */
  let activeGalleryFilter = 'all';

  function renderGalleryCards() {
    const wrap = $('gallery-grid');
    if (!wrap) return;
    wrap.innerHTML = DATA.gallery.map((item, index) => `
      <button type="button" class="gallery-card aspect-[4/3] text-left block w-full ${activeGalleryFilter !== 'all' && activeGalleryFilter !== item.category ? 'hidden' : ''}" data-gallery-index="${index}" data-gallery-category="${esc(item.category)}" aria-label="Open image: ${esc(item.caption)}">
        <img src="${esc(item.thumb)}" alt="${esc(item.caption)}" class="w-full h-full object-cover" loading="lazy" decoding="async">
        <span class="absolute inset-0 bg-gradient-to-t from-brand-dark/80 via-transparent to-transparent"></span>
        <span class="absolute left-3 right-3 bottom-2.5 text-white text-[11px] font-semibold leading-snug drop-shadow-[0_1px_3px_rgba(0,0,0,0.6)]">${esc(item.caption)}</span>
      </button>`).join('');
    updateGalleryCount();
  }

  function applyGalleryFilter(category) {
    activeGalleryFilter = category || 'all';
    document.querySelectorAll('.filter-chip[data-gallery-filter]').forEach((chip) => {
      chip.classList.toggle('is-active', chip.dataset.galleryFilter === activeGalleryFilter);
    });
    document.querySelectorAll('.gallery-card').forEach((card) => {
      const show = activeGalleryFilter === 'all' || card.dataset.galleryCategory === activeGalleryFilter;
      card.classList.toggle('hidden', !show);
    });
    updateGalleryCount();
  }

  function updateGalleryCount() {
    const visible = document.querySelectorAll('.gallery-card:not(.hidden)').length;
    const label = $('gallery-count');
    if (label) label.textContent = `${visible} ${visible === 1 ? 'photo' : 'photos'}`;
  }

  /* Lightbox */
  let lightboxFocus = null;
  let lightboxList = [];
  let lightboxPos = 0;

  function openLightbox(dataIndex, trigger) {
    const lightbox = $('lightbox');
    if (!lightbox) return;
    const visible = Array.from(document.querySelectorAll('.gallery-card:not(.hidden)')).map((el) => Number(el.dataset.galleryIndex));
    lightboxList = visible.length ? visible : DATA.gallery.map((_, i) => i);
    lightboxPos = Math.max(0, lightboxList.indexOf(Number(dataIndex)));
    lightboxFocus = trigger || document.activeElement;
    showLightboxItem();
    lightbox.classList.remove('hidden');
    lockBodyScroll();
    setTimeout(() => $('lightbox-close')?.focus({ preventScroll: true }), 60);
  }

  function showLightboxItem() {
    const item = DATA.gallery[lightboxList[lightboxPos]];
    if (!item) return;
    const img = $('lightbox-img');
    if (img) { img.src = item.full; img.alt = item.caption; }
    const cap = $('lightbox-caption');
    if (cap) cap.textContent = item.caption;
    const count = $('lightbox-counter');
    if (count) count.textContent = `${lightboxPos + 1} / ${lightboxList.length}`;
    const prev = $('lightbox-prev');
    const next = $('lightbox-next');
    if (prev) prev.disabled = lightboxList.length < 2;
    if (next) next.disabled = lightboxList.length < 2;
  }

  function stepLightbox(delta) {
    if (lightboxList.length < 2) return;
    lightboxPos = (lightboxPos + delta + lightboxList.length) % lightboxList.length;
    showLightboxItem();
  }

  function closeLightbox() {
    const lightbox = $('lightbox');
    if (!lightbox || lightbox.classList.contains('hidden')) return;
    lightbox.classList.add('hidden');
    unlockBodyScroll();
    if (lightboxFocus && document.contains(lightboxFocus)) {
      try { lightboxFocus.focus({ preventScroll: true }); } catch (err) { /* ignore */ }
    }
  }

  /* ------------------------------------------------------------------ */
  /* Modal stack + focus management                                      */
  /* ------------------------------------------------------------------ */
  const modalStack = [];
  const lastFocusedBeforeModal = {};
  const modalHideTimers = {};

  function getFocusable(container) {
    if (!container) return [];
    return Array.from(container.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'))
      .filter((el) => el.offsetParent !== null || el.getClientRects().length > 0);
  }

  function openModal(id, trigger) {
    const modal = $(id);
    if (!modal) return;
    if (modalHideTimers[id]) { clearTimeout(modalHideTimers[id]); delete modalHideTimers[id]; }
    if (!modalStack.includes(id)) {
      modalStack.push(id);
      lockBodyScroll();
    }
    lastFocusedBeforeModal[id] = trigger || document.activeElement;
    modal.classList.remove('hidden');
    const scrim = modal.querySelector('.modal-scrim');
    const sheet = modal.querySelector('.sheet');
    if (scrim) scrim.classList.remove('open');
    if (sheet) { sheet.classList.remove('sheet-active'); sheet.classList.add('sheet-enter'); }
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (scrim) scrim.classList.add('open');
        if (sheet) { sheet.classList.remove('sheet-enter'); sheet.classList.add('sheet-active'); }
      });
    });
    setTimeout(() => { if (sheet && modalStack.includes(id)) sheet.focus({ preventScroll: true }); }, 70);
  }

  function closeModal(id, opts) {
    opts = opts || {};
    const modal = $(id);
    if (!modal || modal.classList.contains('hidden')) return;
    const idx = modalStack.indexOf(id);
    if (idx >= 0) {
      modalStack.splice(idx, 1);
      unlockBodyScroll();
    }
    const scrim = modal.querySelector('.modal-scrim');
    const sheet = modal.querySelector('.sheet');
    if (scrim) scrim.classList.remove('open');
    if (sheet) { sheet.classList.remove('sheet-active'); sheet.classList.add('sheet-enter'); }
    const returnFocus = lastFocusedBeforeModal[id];
    if (modalHideTimers[id]) clearTimeout(modalHideTimers[id]);
    modalHideTimers[id] = setTimeout(() => {
      if (!modalStack.includes(id)) {
        modal.classList.add('hidden');
        if (opts.restoreFocus !== false && modalStack.length === 0 && !isMobileMenuOpen) {
          const l = $('lightbox');
          if (l && !l.classList.contains('hidden')) return;
          if (returnFocus && document.contains(returnFocus) && returnFocus.offsetParent !== null) {
            try { returnFocus.focus({ preventScroll: true }); } catch (err) { /* ignore */ }
          }
        }
      }
    }, 340);
  }

  function getTopOverlay() {
    const lightbox = $('lightbox');
    if (lightbox && !lightbox.classList.contains('hidden')) return lightbox;
    if (modalStack.length) {
      const id = modalStack[modalStack.length - 1];
      return $(id);
    }
    if (isMobileMenuOpen) return $('mobile-drawer');
    return null;
  }

  function trapOverlayFocus(event) {
    if (event.key !== 'Tab') return;
    const container = getTopOverlay();
    if (!container) return;
    const focusables = getFocusable(container);
    if (!focusables.length) { event.preventDefault(); return; }
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (!container.contains(document.activeElement)) {
      event.preventDefault();
      first.focus();
      return;
    }
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  /* ------------------------------------------------------------------ */
  /* Detail sheet                                                        */
  /* ------------------------------------------------------------------ */
  function findItem(kind, id) {
    const list = kind === 'rwenzori' ? DATA.rwenzori : DATA.safaris;
    return list.find((entry) => entry.id === id) || null;
  }

  function openDetail(kind, id, trigger) {
    const item = findItem(kind, id);
    if (!item) return;
    const content = $('detail-modal-content');
    if (!content) return;
    let html = '';
    if (kind === 'safari') {
      const itinerary = item.itinerary || [];
      const wa = `https://wa.me/${CONTACT.whatsappNumber}?text=${encodeURIComponent(safariMessageFor(item))}`;
      const mail = `mailto:${CONTACT.email}?subject=${encodeURIComponent('Safari enquiry: ' + item.title)}&body=${encodeURIComponent(safariMessageFor(item))}`;
      html = `
        <div class="relative h-52 sm:h-64 md:h-72 bg-line overflow-hidden">
          <img src="${esc(item.image)}" alt="${esc(item.title)}" class="w-full h-full object-cover">
          <div class="absolute inset-0 bg-gradient-to-t from-brand-dark/85 via-brand-dark/15 to-transparent"></div>
          <div class="absolute left-4 right-4 bottom-4 flex flex-wrap gap-2 pr-12">
            <span class="px-3 py-1 rounded-full bg-white/95 text-brand-deep text-[10px] font-bold uppercase tracking-wide">${esc(item.duration)}</span>
            <span class="px-3 py-1 rounded-full bg-brand text-white text-[10px] font-bold uppercase tracking-wide">${esc(item.tag)}</span>
          </div>
        </div>
        <div class="p-5 sm:p-7 space-y-6">
          <div>
            <div class="eyebrow">${esc(item.category)}</div>
            <h2 id="detail-modal-title" class="font-serif text-[28px] sm:text-[34px] font-extrabold leading-tight mt-1">${esc(item.title)}</h2>
            <p class="text-[14px] italic text-brand-deep/65 mt-1.5">${esc(item.subtitle)}</p>
          </div>
          <p class="text-[14px] text-black/65 leading-relaxed">${esc(item.description)}</p>
          ${itinerary.length ? `
          <div>
            <h3 class="font-serif text-[20px] font-extrabold flex items-center gap-2">${ico('route', 'w-4 h-4 text-accent')} Day-by-Day Itinerary</h3>
            <div class="mt-3">
              ${itinerary.map((d) => `
                <div class="detail-day">
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="px-2.5 py-1 rounded-full bg-brand text-white text-[10px] font-bold uppercase tracking-wide">${esc(d.day)}</span>
                    <h4 class="text-[13.5px] font-bold text-brand-deep">${esc(d.title || d.camp || '')}</h4>
                  </div>
                  <p class="text-[12.5px] text-black/60 leading-relaxed mt-2">${esc(d.detail)}</p>
                </div>`).join('')}
            </div>
          </div>` : ''}
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div class="rounded-2xl bg-mist border border-line p-5">
              <h3 class="font-serif text-[18px] font-extrabold">Trip Highlights</h3>
              <ul class="mt-3 space-y-2.5">
                ${(item.highlights || []).map((h) => `<li class="flex items-start gap-2 text-[12.5px] text-black/65 leading-snug">${ico('check', 'w-3.5 h-3.5 text-brand shrink-0 mt-0.5')}<span>${esc(h)}</span></li>`).join('')}
              </ul>
            </div>
            <div class="rounded-2xl bg-mist border border-line p-5">
              <h3 class="font-serif text-[18px] font-extrabold">What's Included</h3>
              <ul class="mt-3 space-y-2.5">
                ${(item.includes || []).map((h) => `<li class="flex items-start gap-2 text-[12.5px] text-black/65 leading-snug">${ico('check', 'w-3.5 h-3.5 text-brand shrink-0 mt-0.5')}<span>${esc(h)}</span></li>`).join('')}
              </ul>
            </div>
          </div>
          <div class="rounded-2xl bg-brand text-white p-5 sm:p-6">
            <div class="text-[10px] font-bold uppercase tracking-[0.2em] text-accent-soft">Plan This Safari</div>
            <h3 class="font-serif text-[22px] font-extrabold mt-1">Make it yours</h3>
            <p class="text-[13px] text-white/75 leading-relaxed mt-2">Tell us your preferred dates and group size. Our team will confirm availability, inclusions and pricing.</p>
            <div class="mt-4 flex flex-wrap gap-2">
              <button type="button" class="btn btn-white h-11 px-5 text-[12.5px]" data-book-kind="safari" data-book-id="${esc(item.id)}">${ico('calendar-check', 'w-4 h-4')} Book This Safari</button>
              <a class="btn btn-whatsapp h-11 px-5 text-[12.5px]" href="${wa}" target="_blank" rel="noopener">${ico('message-circle', 'w-4 h-4')} Ask on WhatsApp</a>
              <button type="button" class="btn btn-outline-light h-11 px-5 text-[12.5px]" data-enquiry-kind="safari" data-enquiry-id="${esc(item.id)}">${ico('mail', 'w-4 h-4')} Ask a Question</button>
            </div>
          </div>
        </div>`;
    } else {
      const wa = `https://wa.me/${CONTACT.whatsappNumber}?text=${encodeURIComponent(rwenzoriMessageFor(item))}`;
      html = `
        <div class="relative h-52 sm:h-64 md:h-72 bg-line overflow-hidden">
          <img src="${esc(item.image)}" alt="${esc(item.name)}" class="w-full h-full object-cover">
          <div class="absolute inset-0 bg-gradient-to-t from-brand-dark/85 via-brand-dark/15 to-transparent"></div>
          <div class="absolute left-4 right-4 bottom-4 flex flex-wrap gap-2 pr-12">
            <span class="px-3 py-1 rounded-full bg-brand text-white text-[10px] font-bold uppercase tracking-wide">${esc(item.days)}</span>
            <span class="px-3 py-1 rounded-full bg-white/95 text-brand-deep text-[10px] font-bold uppercase tracking-wide">${esc(item.difficulty)}</span>
          </div>
        </div>
        <div class="p-5 sm:p-7 space-y-6">
          <div>
            <div class="eyebrow">Rwenzori Mountain Expedition</div>
            <h2 id="detail-modal-title" class="font-serif text-[28px] sm:text-[34px] font-extrabold leading-tight mt-1">${esc(item.name)}</h2>
            <p class="text-[14px] italic text-brand-deep/65 mt-1.5">${esc(item.tagline)}</p>
          </div>
          <p class="text-[14px] text-black/65 leading-relaxed">${esc(item.summary)}</p>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div class="rounded-2xl bg-mist border border-line p-4"><div class="text-[10px] font-bold uppercase tracking-[0.16em] text-accent">Duration</div><div class="text-[14px] font-bold mt-1">${esc(item.days)}</div></div>
            <div class="rounded-2xl bg-mist border border-line p-4"><div class="text-[10px] font-bold uppercase tracking-[0.16em] text-accent">Highest Point</div><div class="text-[13px] font-bold mt-1">${esc(item.maxAlt)}</div></div>
            <div class="rounded-2xl bg-mist border border-line p-4"><div class="text-[10px] font-bold uppercase tracking-[0.16em] text-accent">Difficulty</div><div class="text-[14px] font-bold mt-1">${esc(item.difficulty)}</div></div>
          </div>
          <div>
            <h3 class="font-serif text-[20px] font-extrabold flex items-center gap-2">${ico('route', 'w-4 h-4 text-accent')} Full Day-by-Day Itinerary</h3>
            <p class="text-[12px] text-black/45 mt-1">All routes depart from Nyakalengija at 1,615m. Accredited Rwenzori Mountaineering Services guides and porters are included.</p>
            <div class="mt-3">
              ${(item.itinerary || []).map((d) => `
                <div class="detail-day">
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="px-2.5 py-1 rounded-full bg-brand text-white text-[10px] font-bold uppercase tracking-wide">${esc(d.day)}</span>
                    <h4 class="text-[13.5px] font-bold text-brand-deep">${esc(d.camp)}</h4>
                  </div>
                  <p class="text-[12.5px] text-black/60 leading-relaxed mt-2">${esc(d.detail)}</p>
                </div>`).join('')}
            </div>
          </div>
          <div class="rounded-2xl bg-brand text-white p-5 sm:p-6">
            <div class="text-[10px] font-bold uppercase tracking-[0.2em] text-accent-soft">Plan Your Expedition</div>
            <h3 class="font-serif text-[22px] font-extrabold mt-1">Ready for the Mountains of the Moon?</h3>
            <p class="text-[13px] text-white/75 leading-relaxed mt-2">Tell us your dates and fitness level. Tehillah Travels manages the full logistics, from guides and porters to hut accommodation and park fees.</p>
            <div class="mt-4 flex flex-wrap gap-2">
              <button type="button" class="btn btn-white h-11 px-5 text-[12.5px]" data-book-kind="rwenzori" data-book-id="${esc(item.id)}">${ico('calendar-check', 'w-4 h-4')} Book This Route</button>
              <a class="btn btn-whatsapp h-11 px-5 text-[12.5px]" href="${wa}" target="_blank" rel="noopener">${ico('message-circle', 'w-4 h-4')} Ask on WhatsApp</a>
              <button type="button" class="btn btn-outline-light h-11 px-5 text-[12.5px]" data-enquiry-kind="rwenzori" data-enquiry-id="${esc(item.id)}">${ico('mail', 'w-4 h-4')} Ask a Question</button>
            </div>
          </div>
        </div>`;
    }
    content.innerHTML = html;
    content.scrollTop = 0;
    refreshIcons();
    openModal('detail-modal', trigger || document.activeElement);
  }

  /* ------------------------------------------------------------------ */
  /* Booking modal                                                       */
  /* ------------------------------------------------------------------ */
  function initBookingItems() {
    const select = $('booking-item');
    if (!select) return;
    const groups = [];
    groups.push(`<optgroup label="Nshara Lodge"><option value="lodge" data-interest="lodge">Nshara Lodge — Cottage Stay</option></optgroup>`);
    groups.push(`<optgroup label="Safari Packages">${DATA.safaris.map((item) => `<option value="safari:${esc(item.id)}" data-interest="safari">${esc(item.title)} (${esc(item.duration)})</option>`).join('')}</optgroup>`);
    groups.push(`<optgroup label="Rwenzori Routes">${DATA.rwenzori.map((item) => `<option value="rwenzori:${esc(item.id)}" data-interest="rwenzori">${esc(item.name)} (${esc(item.days)})</option>`).join('')}</optgroup>`);
    select.innerHTML = `<option value="">Not sure yet — help me choose</option>${groups.join('')}`;
  }

  const PREFILL_INTERESTS = { safari: 'safari', rwenzori: 'rwenzori', lodge: 'lodge' };

  function prefillForKind(kind, id) {
    if (kind === 'lodge') {
      return { interest: 'lodge', itemKey: 'lodge', title: 'Nshara Lodge — Cottage Stay' };
    }
    const item = findItem(kind, id);
    if (!item) return null;
    return {
      interest: PREFILL_INTERESTS[kind] || 'safari',
      itemKey: `${kind}:${id}`,
      title: kind === 'rwenzori' ? item.name : item.title
    };
  }

  function setBookingContext(prefill) {
    const context = $('booking-context');
    const contextText = $('booking-context-text');
    const title = $('booking-modal-title');
    const interest = $('booking-interest');
    const itemSelect = $('booking-item');
    if (prefill) {
      if (context && contextText) {
        contextText.textContent = prefill.title;
        context.classList.remove('hidden');
      }
      if (interest) interest.value = prefill.interest;
      if (itemSelect) itemSelect.value = prefill.itemKey || '';
      if (title) title.textContent = 'Book Your Experience';
    } else {
      if (context) context.classList.add('hidden');
      if (itemSelect) itemSelect.value = '';
      if (interest) interest.value = '';
      if (title) title.textContent = 'Plan Your Stay';
    }
  }

  function openBookingModal(prefill, trigger) {
    clearFormErrors('booking-form');
    setBookingContext(prefill || null);
    const status = $('booking-status');
    if (status) status.textContent = '';
    openModal('booking-modal', trigger || document.activeElement);
  }

  function openBookingFor(kind, id, trigger, returnFocus) {
    const prefill = prefillForKind(kind, id);
    if (!prefill) return;
    const detail = $('detail-modal');
    const openedFromDetail = detail && !detail.classList.contains('hidden');
    let returnTarget = returnFocus || trigger || document.activeElement;
    if (openedFromDetail) {
      returnTarget = returnFocus || lastFocusedBeforeModal['detail-modal'] || trigger || document.activeElement;
      closeModal('detail-modal', { restoreFocus: false });
      setTimeout(() => openBookingModal(prefill, returnTarget), 80);
    } else {
      openBookingModal(prefill, returnTarget);
    }
  }

  function clearBookingContext() {
    const context = $('booking-context');
    if (context) context.classList.add('hidden');
    const item = $('booking-item');
    if (item) { item.value = ''; item.focus({ preventScroll: true }); }
    const title = $('booking-modal-title');
    if (title) title.textContent = 'Plan Your Stay';
  }

  /* ------------------------------------------------------------------ */
  /* Form validation and messages                                        */
  /* ------------------------------------------------------------------ */
  function pad2(n) { return String(n).padStart(2, '0'); }
  function formatDateInput(date) {
    const d = date instanceof Date ? date : new Date(date);
    return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  }
  function clearFormErrors(formId) {
    const form = $(formId);
    if (!form) return;
    form.querySelectorAll('[aria-invalid="true"]').forEach((field) => field.removeAttribute('aria-invalid'));
    form.querySelectorAll('.field-error').forEach((el) => {
      el.textContent = '';
      el.classList.remove('is-visible');
    });
  }
  function setFieldError(fieldId, message) {
    const field = $(fieldId);
    if (!field) return;
    field.setAttribute('aria-invalid', 'true');
    const error = $(fieldId + '-error');
    if (error) {
      error.textContent = message;
      error.classList.add('is-visible');
    }
  }
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function getBookingData() {
    const val = (id) => ($(id)?.value || '').trim();
    const interestSelect = $('booking-interest');
    const itemSelect = $('booking-item');
    const interest = val('booking-interest');
    const itemKey = val('booking-item');
    return {
      name: val('booking-name'),
      email: val('booking-email'),
      phone: val('booking-phone'),
      interest,
      interestLabel: interestSelect && interestSelect.selectedIndex >= 0 ? interestSelect.options[interestSelect.selectedIndex].textContent : '',
      itemKey,
      itemLabel: itemKey && itemSelect && itemSelect.selectedIndex >= 0 ? itemSelect.options[itemSelect.selectedIndex].textContent : '',
      date: val('booking-date'),
      guests: val('booking-guests'),
      notes: val('booking-notes')
    };
  }

  function validateBooking() {
    clearFormErrors('booking-form');
    const data = getBookingData();
    const today = formatDateInput(new Date());
    let firstInvalid = null;
    const fail = (id, msg) => { setFieldError(id, msg); if (!firstInvalid) firstInvalid = id; };
    if (data.name.length < 2) fail('booking-name', 'Please enter your full name.');
    if (!EMAIL_RE.test(data.email)) fail('booking-email', 'Please enter a valid email address.');
    if (data.phone && data.phone.replace(/\D/g, '').length < 9) fail('booking-phone', 'Please enter a valid phone number.');
    if (!data.interest) fail('booking-interest', 'Please select what you would like to book.');
    if (data.date && data.date < today) fail('booking-date', 'Please choose today or a future date.');
    if (data.guests) {
      const guests = Number(data.guests);
      if (!Number.isInteger(guests) || guests < 1 || guests > 500) fail('booking-guests', 'Please enter a number between 1 and 500.');
    }
    if (data.date && data.date < today) { /* already handled */ }
    if (firstInvalid) {
      const field = $(firstInvalid);
      if (field) field.focus({ preventScroll: false });
      return null;
    }
    return data;
  }

  function buildBookingMessage(data) {
    const lines = [
      'Hello Tehillah Travels 👋',
      '',
      'WEBSITE BOOKING REQUEST',
      `Name: ${data.name}`,
      `Email: ${data.email}`,
      `Phone: ${data.phone || 'Not provided'}`,
      `Interested In: ${data.interestLabel}`
    ];
    if (data.itemLabel) lines.push(`Experience / Accommodation: ${data.itemLabel}`);
    if (data.date) lines.push(`Preferred Date: ${data.date}`);
    if (data.guests) lines.push(`Guests: ${data.guests}`);
    if (data.notes) lines.push('', `Notes: ${data.notes}`);
    lines.push('', 'Please confirm availability and next steps. Thank you!');
    return lines.join('\n');
  }

  function getBookingWhatsAppUrl(data) {
    return `https://wa.me/${CONTACT.whatsappNumber}?text=${encodeURIComponent(buildBookingMessage(data))}`;
  }
  function getBookingEmailUrl(data) {
    const subject = `Booking Request: ${data.interestLabel}${data.itemLabel ? ' - ' + data.itemLabel : ''}`;
    return `mailto:${CONTACT.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(buildBookingMessage(data))}`;
  }
  function submitBooking(channel) {
    const data = validateBooking();
    if (!data) return;
    const status = $('booking-status');
    if (channel === 'email') {
      window.location.href = getBookingEmailUrl(data);
      if (status) status.textContent = 'Opening your email app with the booking request.';
      triggerToast('Opening your email app...');
    } else {
      const url = getBookingWhatsAppUrl(data);
      const win = window.open(url, '_blank', 'noopener');
      if (!win) window.location.href = url;
      if (status) status.textContent = 'Opening WhatsApp with the booking request.';
      triggerToast('Booking request opened in WhatsApp');
    }
    haptic(10);
  }

  function initEnquiryForm() {
    const today = formatDateInput(new Date());
    const date = $('enquiry-date');
    if (date) date.min = today;
    const bookingDate = $('booking-date');
    if (bookingDate) bookingDate.min = today;
  }

  function getEnquiryData() {
    const val = (id) => ($(id)?.value || '').trim();
    const typeSelect = $('enquiry-type');
    const type = val('enquiry-type');
    return {
      name: val('enquiry-name'),
      email: val('enquiry-email'),
      phone: val('enquiry-phone'),
      type,
      typeLabel: typeSelect && typeSelect.selectedIndex >= 0 ? typeSelect.options[typeSelect.selectedIndex].textContent : 'General Inquiry',
      date: val('enquiry-date'),
      guests: val('enquiry-guests'),
      message: val('enquiry-message'),
      service: val('enquiry-service')
    };
  }

  function validateEnquiry() {
    clearFormErrors('enquiry-form');
    const data = getEnquiryData();
    const today = formatDateInput(new Date());
    let firstInvalid = null;
    const fail = (id, msg) => { setFieldError(id, msg); if (!firstInvalid) firstInvalid = id; };
    if (data.name.length < 2) fail('enquiry-name', 'Please enter your full name.');
    if (!EMAIL_RE.test(data.email)) fail('enquiry-email', 'Please enter a valid email address.');
    if (data.phone && data.phone.replace(/\D/g, '').length < 9) fail('enquiry-phone', 'Please enter a valid phone number.');
    if (!data.type) fail('enquiry-type', 'Please select an enquiry type.');
    if (data.date && data.date < today) fail('enquiry-date', 'Please choose today or a future date.');
    if (data.guests) {
      const guests = Number(data.guests);
      if (!Number.isInteger(guests) || guests < 1 || guests > 500) fail('enquiry-guests', 'Please enter a number between 1 and 500.');
    }
    if (data.message.length < 10) fail('enquiry-message', 'Please write at least 10 characters.');
    if (firstInvalid) {
      const field = $(firstInvalid);
      if (field) field.focus({ preventScroll: false });
      return null;
    }
    return data;
  }

  function buildEnquiryMessage(data) {
    const lines = [
      'Hello Tehillah Travels 👋',
      '',
      'WEBSITE ENQUIRY',
      `Name: ${data.name}`,
      `Email: ${data.email}`,
      `Phone: ${data.phone || 'Not provided'}`,
      `Enquiry Type: ${data.typeLabel}`
    ];
    if (data.service) lines.push(`Experience / Interest: ${data.service}`);
    if (data.date) lines.push(`Preferred Date: ${data.date}`);
    if (data.guests) lines.push(`Guests: ${data.guests}`);
    lines.push('', `Message: ${data.message}`, '', 'Please get back to me. Thank you!');
    return lines.join('\n');
  }

  function getEnquiryWhatsAppUrl(data) {
    return `https://wa.me/${CONTACT.whatsappNumber}?text=${encodeURIComponent(buildEnquiryMessage(data))}`;
  }
  function getEnquiryEmailUrl(data) {
    const subject = `Website Enquiry: ${data.typeLabel}${data.service ? ' - ' + data.service : ''}`;
    return `mailto:${CONTACT.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(buildEnquiryMessage(data))}`;
  }
  function submitEnquiry(channel) {
    const data = validateEnquiry();
    if (!data) return;
    const status = $('enquiry-status');
    if (channel === 'email') {
      window.location.href = getEnquiryEmailUrl(data);
      if (status) status.textContent = 'Opening your email app with the enquiry.';
      triggerToast('Opening your email app...');
    } else {
      const url = getEnquiryWhatsAppUrl(data);
      const win = window.open(url, '_blank', 'noopener');
      if (!win) window.location.href = url;
      if (status) status.textContent = 'Opening WhatsApp with the enquiry.';
      triggerToast('Enquiry opened in WhatsApp');
    }
    haptic(10);
  }

  function startEnquiryFromItem(kind, id) {
    const item = findItem(kind, id);
    if (!item) return;
    const title = kind === 'rwenzori' ? item.name : item.title;
    closeModal('detail-modal', { restoreFocus: false });
    navigateTo({ tab: 'about', anchor: 'enquiry-section' });
    clearFormErrors('enquiry-form');
    const type = $('enquiry-type');
    const service = $('enquiry-service');
    const message = $('enquiry-message');
    if (type) type.value = kind === 'rwenzori' ? 'rwenzori' : 'safari';
    if (service) service.value = `${title}${kind === 'rwenzori' ? ' (' + item.days + ')' : ' (' + item.duration + ')'}`;
    if (message && (!message.value.trim() || message.value.trim().startsWith('I would like to enquire about '))) {
      message.value = `I would like to enquire about ${title}.`;
    }
    setTimeout(() => $('enquiry-name')?.focus({ preventScroll: true }), 500);
  }

  /* ------------------------------------------------------------------ */
  /* Hero carousel                                                       */
  /* ------------------------------------------------------------------ */
  function initHeroSlider() {
    const root = document.querySelector('[data-hero-slider]');
    if (!root) return;
    const slides = Array.from(root.querySelectorAll('.hero-slide'));
    const dotsWrap = $('hero-dots');
    const prevBtn = $('hero-prev');
    const nextBtn = $('hero-next');
    if (!slides.length) return;
    let index = 0;
    let timer = null;

    function renderDots() {
      if (!dotsWrap) return;
      dotsWrap.innerHTML = slides.map((slide, i) => `<button type="button" class="hero-dot h-2.5 rounded-full transition-all duration-300" data-hero-dot="${i}" aria-label="Show slide ${i + 1}: ${esc(slide.dataset.heroLabel || '')}"></button>`).join('');
    }

    function paint() {
      slides.forEach((slide, i) => {
        const active = i === index;
        slide.classList.toggle('is-active', active);
        slide.setAttribute('aria-hidden', active ? 'false' : 'true');
        slide.querySelectorAll('a,button').forEach((el) => { el.tabIndex = active ? 0 : -1; });
      });
      if (dotsWrap) {
        Array.from(dotsWrap.children).forEach((dot, i) => {
          const active = i === index;
          dot.className = `hero-dot h-2.5 rounded-full transition-all duration-300 ${active ? 'w-7 bg-white' : 'w-2.5 bg-white/45 hover:bg-white/75'}`;
          dot.setAttribute('aria-current', active ? 'true' : 'false');
        });
      }
    }

    function goTo(next) {
      index = (next + slides.length) % slides.length;
      paint();
    }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    function start() {
      stop();
      if (reducedMotion || slides.length < 2) return;
      timer = setInterval(() => goTo(index + 1), 7000);
    }

    renderDots();
    paint();
    if (prevBtn) prevBtn.addEventListener('click', () => { goTo(index - 1); start(); haptic(); });
    if (nextBtn) nextBtn.addEventListener('click', () => { goTo(index + 1); start(); haptic(); });
    if (dotsWrap) {
      dotsWrap.addEventListener('click', (event) => {
        const dot = event.target.closest('[data-hero-dot]');
        if (!dot) return;
        goTo(Number(dot.dataset.heroDot));
        start();
        haptic();
      });
    }
    root.addEventListener('mouseenter', stop);
    root.addEventListener('mouseleave', start);
    root.addEventListener('focusin', stop);
    root.addEventListener('focusout', (event) => {
      if (!root.contains(event.relatedTarget)) start();
    });
    start();
  }

  /* ------------------------------------------------------------------ */
  /* Global event wiring                                                 */
  /* ------------------------------------------------------------------ */
  let globalEventsBound = false;

  function bindGlobalEvents() {
    if (globalEventsBound) return;
    globalEventsBound = true;

    document.addEventListener('click', (event) => {
      const social = event.target.closest('[data-placeholder-social]');
      if (social) {
        event.preventDefault();
        triggerToast(`${social.dataset.placeholderSocial} link is coming soon — add the owner's URL in index.html`);
        return;
      }

      const toggleDrawer = event.target.closest('[data-toggle-drawer]');
      if (toggleDrawer) { event.preventDefault(); toggleMobileMenu(); return; }

      const closeDrawer = event.target.closest('[data-close-drawer]');
      if (closeDrawer) { event.preventDefault(); closeMobileMenu(); return; }

      const tabLink = event.target.closest('[data-tab-link]');
      if (tabLink) {
        event.preventDefault();
        navigateTo({
          tab: tabLink.dataset.tabLink,
          view: tabLink.dataset.safariView || null,
          anchor: tabLink.dataset.anchor || null
        });
        return;
      }

      const segTab = event.target.closest('.seg-tab[data-safari-view]');
      if (segTab) {
        const view = segTab.dataset.safariView;
        setSafariView(view, { scrollTo: view === 'rwenzori' ? 'rwenzori' : 'safari-packages', updateHash: true });
        return;
      }

      const safariFilter = event.target.closest('[data-safari-filter]');
      if (safariFilter) {
        activeSafariFilter = safariFilter.dataset.safariFilter;
        document.querySelectorAll('[data-safari-filter]').forEach((chip) => chip.classList.toggle('is-active', chip === safariFilter));
        applySafariFilters();
        return;
      }

      const galleryFilter = event.target.closest('[data-gallery-filter]');
      if (galleryFilter) {
        applyGalleryFilter(galleryFilter.dataset.galleryFilter);
        return;
      }

      const galleryCard = event.target.closest('[data-gallery-index]');
      if (galleryCard) {
        openLightbox(Number(galleryCard.dataset.galleryIndex), galleryCard);
        return;
      }

      const detailBtn = event.target.closest('[data-detail-kind]');
      if (detailBtn) {
        openDetail(detailBtn.dataset.detailKind, detailBtn.dataset.detailId, detailBtn);
        return;
      }

      const bookBtn = event.target.closest('[data-book-kind]');
      if (bookBtn) {
        openBookingFor(bookBtn.dataset.bookKind, bookBtn.dataset.bookId, bookBtn);
        return;
      }

      const openBookingBtn = event.target.closest('[data-open-booking]');
      if (openBookingBtn) {
        openBookingModal(null, openBookingBtn);
        return;
      }

      const enquiryJump = event.target.closest('[data-enquiry-jump]');
      if (enquiryJump) {
        closeModal('booking-modal', { restoreFocus: false });
        navigateTo({ tab: 'about', anchor: 'enquiry-section' });
        return;
      }

      const enquiryQuick = event.target.closest('[data-enquiry-kind]');
      if (enquiryQuick) {
        startEnquiryFromItem(enquiryQuick.dataset.enquiryKind, enquiryQuick.dataset.enquiryId);
        return;
      }

      const closeModalBtn = event.target.closest('[data-close-modal]');
      if (closeModalBtn) {
        closeModal(closeModalBtn.dataset.closeModal);
        return;
      }

      const submitBookingBtn = event.target.closest('[data-submit-booking]');
      if (submitBookingBtn) {
        submitBooking(submitBookingBtn.dataset.submitBooking);
        return;
      }

      const submitEnquiryBtn = event.target.closest('[data-submit-enquiry]');
      if (submitEnquiryBtn) {
        submitEnquiry(submitEnquiryBtn.dataset.submitEnquiry);
        return;
      }
    });

    document.addEventListener('keydown', (event) => {
      const lightbox = $('lightbox');
      if (lightbox && !lightbox.classList.contains('hidden')) {
        if (event.key === 'Escape') { event.preventDefault(); closeLightbox(); return; }
        if (event.key === 'ArrowLeft') { event.preventDefault(); stepLightbox(-1); return; }
        if (event.key === 'ArrowRight') { event.preventDefault(); stepLightbox(1); return; }
      }
      if (event.key === 'Escape') {
        if (modalStack.length) { event.preventDefault(); closeModal(modalStack[modalStack.length - 1]); return; }
        if (isMobileMenuOpen) { event.preventDefault(); closeMobileMenu(); return; }
      }
      if (event.key === 'Tab') trapOverlayFocus(event);
    });

    document.addEventListener('input', (event) => {
      if (event.target && event.target.id === 'safari-search') applySafariFilters();
    });

    document.addEventListener('change', (event) => {
      if (!event.target) return;
      if (event.target.id === 'booking-interest') {
        const interest = event.target.value;
        const item = $('booking-item');
        if (item && item.value) {
          const option = item.options[item.selectedIndex];
          const itemInterest = option ? option.dataset.interest : '';
          if (interest && itemInterest && itemInterest !== interest) {
            item.value = '';
            const context = $('booking-context');
            if (context) context.classList.add('hidden');
            const title = $('booking-modal-title');
            if (title) title.textContent = 'Plan Your Stay';
          }
        }
      }
    });

    window.addEventListener('scroll', () => {
      const topBar = $('top-app-bar');
      if (!topBar) return;
      topBar.classList.toggle('scrolled', window.scrollY > 8);
    }, { passive: true });

    window.addEventListener('hashchange', () => handleHash(false));
    window.addEventListener('resize', () => { if (window.innerWidth >= 768 && isMobileMenuOpen) closeMobileMenu(); });
  }

  function initLightboxControls() {
    const lightbox = $('lightbox');
    if (!lightbox) return;
    $('lightbox-close')?.addEventListener('click', closeLightbox);
    $('lightbox-prev')?.addEventListener('click', () => stepLightbox(-1));
    $('lightbox-next')?.addEventListener('click', () => stepLightbox(1));
    lightbox.addEventListener('click', (event) => {
      if (event.target === lightbox) closeLightbox();
    });
  }

  function init() {
    renderSafariCards();
    renderRwenzoriCards();
    renderGalleryCards();
    initBookingItems();
    initHeroSlider();
    initLightboxControls();
    initEnquiryForm();
    bindGlobalEvents();

    const clearContextBtn = $('booking-clear-context');
    if (clearContextBtn) clearContextBtn.addEventListener('click', clearBookingContext);

    const bookingForm = $('booking-form');
    if (bookingForm) bookingForm.addEventListener('submit', (event) => event.preventDefault());
    const enquiryForm = $('enquiry-form');
    if (enquiryForm) enquiryForm.addEventListener('submit', (event) => { event.preventDefault(); submitEnquiry('whatsapp'); });

    handleHash(true);
    syncNavState(currentTab);
    refreshIcons();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
/* Tehillah Travels — Interactive Leaflet Expedition Map */
(function () {
  'use strict';

  function initExpeditionMap() {
    const mapEl = document.getElementById('tehillah-leaflet-map');
    if (!mapEl || typeof L === 'undefined') return;

    const DATA = window.TEHILLAH_DATA || { safaris: [], rwenzori: [] };
    const findSafari = (id) => (DATA.safaris || []).find((s) => s.id === id);
    const findTrek = (id) => (DATA.rwenzori || []).find((r) => r.id === id);

    // Verified Uganda expedition waypoints
    const WAYPOINTS = [
      {
        id: 'kakyeera-lodge',
        name: 'Nshara Lodge',
        subtitle: 'Partner of Tehillah Travels · Lake Kakyeera Peninsula',
        coords: [-0.5589, 31.1318],
        type: 'lodge',
        badge: 'Basecamp',
        iconLabel: '🏕',
        circuits: ['all', 'western'],
        image: 'assets/images/nshara/lodge-exterior.jpg',
        summary: 'Lakeside cottages and a working farm with zebras, Ankole cattle, hippos & 100+ bird species, 30 min off Masaka–Mbarara Hwy.',
        detailKind: 'lodge',
        detailId: 'lodge',
        bookKind: 'lodge',
        bookId: 'lodge'
      },
      {
        id: 'mabamba-birding',
        name: 'Mabamba Shoebill Swamp',
        subtitle: '1 Day · Papyrus Wetland Canoe',
        coords: [0.0740, 32.3185],
        type: 'wetland',
        badge: 'Birding',
        iconLabel: '🦅',
        circuits: ['all', 'victoria'],
        image: findSafari('mabamba-birding')?.image || 'assets/images/safaris/mabamba-shoebill.jpg',
        summary: findSafari('mabamba-birding')?.subtitle || 'A canoe chase through sacred swamp waters for the prehistoric Shoebill stork.',
        detailKind: 'safari',
        detailId: 'mabamba-birding',
        bookKind: 'safari',
        bookId: 'mabamba-birding'
      },
      {
        id: 'ngamba-island',
        name: 'Ngamba Island Chimpanzee Sanctuary',
        subtitle: '1 Day · Lake Victoria Boat Cruise',
        coords: [-0.1042, 32.6531],
        type: 'wetland',
        badge: 'Primates',
        iconLabel: '🐒',
        circuits: ['all', 'victoria'],
        image: findSafari('ngamba-island')?.image || 'assets/images/safaris/ngamba-island-chimps.jpg',
        summary: findSafari('ngamba-island')?.subtitle || 'Refuge for over 48 rescued chimpanzees on Lake Victoria.',
        detailKind: 'safari',
        detailId: 'ngamba-island',
        bookKind: 'safari',
        bookId: 'ngamba-island'
      },
      {
        id: 'queen-elizabeth',
        name: 'Queen Elizabeth National Park',
        subtitle: '4 Days · Ishasha & Kazinga Channel',
        coords: [-0.2091, 29.8871],
        type: 'safari',
        badge: 'Wildlife',
        iconLabel: '🦁',
        circuits: ['all', 'western'],
        image: findSafari('queen-elizabeth')?.image || 'assets/images/safaris/queen-elizabeth.jpg',
        summary: findSafari('queen-elizabeth')?.subtitle || 'Tree-climbing lions of Ishasha, Kazinga Channel hippos & crater lakes.',
        detailKind: 'safari',
        detailId: 'queen-elizabeth',
        bookKind: 'safari',
        bookId: 'queen-elizabeth'
      },
      {
        id: 'rwenzori-trailhead',
        name: 'Rwenzori Nyakalengija Trailhead',
        subtitle: '1,615m · Gateway to 4, 5, 7 & 9-Day Treks',
        coords: [0.3445, 30.0362],
        type: 'mountain',
        badge: '1,615m',
        iconLabel: '🥾',
        circuits: ['all', 'western'],
        image: findTrek('bujuku-4day')?.image || 'assets/images/safaris/rwenzori-mountains.jpg',
        summary: 'Starting gate for all Rwenzori Mountaineering Services expeditions into the Mountains of the Moon.',
        detailKind: 'rwenzori',
        detailId: 'bujuku-4day',
        bookKind: 'rwenzori',
        bookId: 'bujuku-4day'
      },
      {
        id: 'rwenzori-margherita',
        name: 'Margherita Peak (Mt Stanley)',
        subtitle: '5,109m · Central Circuit 9-Day Summit',
        coords: [0.3800, 29.8700],
        type: 'mountain',
        badge: '5,109m',
        iconLabel: '🏔',
        circuits: ['all', 'western'],
        image: findTrek('central-circuit-9day')?.image || 'assets/images/safaris/rwenzori-glaciers.jpg',
        summary: findTrek('central-circuit-9day')?.tagline || 'Africa’s third-highest summit across permanent equatorial glaciers.',
        detailKind: 'rwenzori',
        detailId: 'central-circuit-9day',
        bookKind: 'rwenzori',
        bookId: 'central-circuit-9day'
      },
      {
        id: 'sipi-falls',
        name: 'Sipi Falls & Mount Elgon',
        subtitle: '4 Days · Waterfalls, Abseiling & Coffee',
        coords: [1.3344, 34.3900],
        type: 'safari',
        badge: 'Eastern',
        iconLabel: '💦',
        circuits: ['all', 'grand'],
        image: findSafari('sipi-falls')?.image || 'assets/images/safaris/sipi-falls.webp',
        summary: findSafari('sipi-falls')?.subtitle || '100m waterfall abseil, Sebei cultural trails & Nyero rock paintings.',
        detailKind: 'safari',
        detailId: 'sipi-falls',
        bookKind: 'safari',
        bookId: 'sipi-falls'
      },
      {
        id: 'kidepo-valley',
        name: 'Kidepo Valley National Park',
        subtitle: '12-Day Grand Safari · Karamoja Wilderness',
        coords: [3.9000, 33.8500],
        type: 'safari',
        badge: 'Signature',
        iconLabel: '🦒',
        circuits: ['all', 'grand'],
        image: findSafari('culture-wildlife')?.image || 'assets/images/safaris/karamojong-festival.jpg',
        summary: 'Cheetahs, ostriches, Karimojong warriors & the remote Narus Valley in northeastern Uganda.',
        detailKind: 'safari',
        detailId: 'culture-wildlife',
        bookKind: 'safari',
        bookId: 'culture-wildlife'
      },
      {
        id: 'murchison-falls',
        name: 'Murchison Falls National Park',
        subtitle: '12-Day Grand Safari · White Nile Gorge',
        coords: [2.2789, 31.6847],
        type: 'safari',
        badge: 'Nile Finale',
        iconLabel: '🌊',
        circuits: ['all', 'grand'],
        image: findSafari('culture-wildlife')?.image || 'assets/images/safaris/karamojong-festival.jpg',
        summary: 'Uganda’s largest park where the Victoria Nile explodes through a 6-metre rock gorge.',
        detailKind: 'safari',
        detailId: 'culture-wildlife',
        bookKind: 'safari',
        bookId: 'culture-wildlife'
      }
    ];

    const CIRCUIT_ROUTES = {
      western: {
        color: '#D96B27',
        coords: [[0.3476, 32.5825], [-0.5589, 31.1318], [-0.2091, 29.8871], [0.3445, 30.0362], [0.3800, 29.8700]]
      },
      grand: {
        color: '#4B9A5D',
        coords: [[0.3476, 32.5825], [1.3344, 34.3900], [3.9000, 33.8500], [2.2789, 31.6847], [0.3476, 32.5825]]
      },
      victoria: {
        color: '#0f766e',
        coords: [[0.3476, 32.5825], [0.0740, 32.3185], [-0.1042, 32.6531]]
      }
    };

    const BASEMAPS = {
      topo: L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', {
        maxZoom: 17,
        attribution: '© OpenStreetMap, SRTM | OpenTopoMap'
      }),
      dark: L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        maxZoom: 19,
        attribution: '© OpenStreetMap © CARTO'
      }),
      sat: L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
        maxZoom: 18,
        attribution: 'Tiles © Esri'
      })
    };

    const map = L.map(mapEl, {
      center: [1.25, 32.25],
      zoom: 7,
      scrollWheelZoom: false,
      layers: [BASEMAPS.topo]
    });

    let activeTileLayer = BASEMAPS.topo;
    const markersLayer = L.layerGroup().addTo(map);
    const routeLayer = L.layerGroup().addTo(map);
    const markerById = {};

    function pinClass(type) {
      if (type === 'lodge') return 'tehillah-pin tehillah-pin-lodge';
      if (type === 'mountain') return 'tehillah-pin tehillah-pin-mountain';
      if (type === 'wetland') return 'tehillah-pin tehillah-pin-wetland';
      return 'tehillah-pin tehillah-pin-safari';
    }

    function popupHtml(wp) {
      const detailBtn = wp.detailKind === 'lodge'
        ? `<button type="button" data-tab-link="lodge" data-anchor="cottages" class="px-3 py-1.5 rounded-full bg-[#1b4a27] text-white text-[11px] font-semibold">Explore Lodge</button>`
        : `<button type="button" data-detail-kind="${wp.detailKind}" data-detail-id="${wp.detailId}" class="px-3 py-1.5 rounded-full bg-[#1b4a27] text-white text-[11px] font-semibold">View Dossier</button>`;

      return `
        <div class="font-sans text-slate-900 bg-white">
          <div class="relative h-28 bg-slate-200">
            <img src="${wp.image}" alt="${wp.name}" class="w-full h-full object-cover" />
            <span class="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-black/75 text-white text-[10px] font-mono">${wp.badge}</span>
          </div>
          <div class="p-3 space-y-1.5">
            <div class="text-[10px] font-mono uppercase tracking-wider text-amber-700 font-semibold">${wp.subtitle}</div>
            <h4 class="font-bold text-sm leading-snug text-slate-900">${wp.name}</h4>
            <p class="text-xs text-slate-600 leading-relaxed">${wp.summary}</p>
            <div class="flex flex-wrap gap-1.5 pt-2">
              ${detailBtn}
              <button type="button" data-book-kind="${wp.bookKind}" data-book-id="${wp.bookId}" class="px-3 py-1.5 rounded-full bg-[#D96B27] text-white text-[11px] font-semibold">Book / Enquire</button>
            </div>
          </div>
        </div>
      `;
    }

    function renderCircuit(circuit) {
      markersLayer.clearLayers();
      routeLayer.clearLayers();

      const filtered = WAYPOINTS.filter((w) => w.circuits.includes(circuit));
      const bounds = [];

      // Draw Kampala hub marker + route polyline when a specific circuit is active
      if (CIRCUIT_ROUTES[circuit]) {
        const route = CIRCUIT_ROUTES[circuit];
        L.polyline(route.coords, {
          color: route.color,
          weight: 3.5,
          opacity: 0.9,
          dashArray: '8 8'
        }).addTo(routeLayer);

        L.circleMarker([0.3476, 32.5825], {
          radius: 6,
          color: '#ffffff',
          weight: 2,
          fillColor: '#111827',
          fillOpacity: 1
        }).bindTooltip('Kampala / Entebbe Hub', { direction: 'top' }).addTo(routeLayer);
      }

      filtered.forEach((wp) => {
        const icon = L.divIcon({
          className: '',
          html: `<div class="${pinClass(wp.type)}" title="${wp.name}">${wp.iconLabel}</div>`,
          iconSize: [34, 34],
          iconAnchor: [17, 17],
          popupAnchor: [0, -16]
        });

        const marker = L.marker(wp.coords, { icon })
          .bindPopup(popupHtml(wp))
          .addTo(markersLayer);

        markerById[wp.id] = marker;
        bounds.push(wp.coords);
      });

      if (bounds.length) {
        map.fitBounds(bounds, { padding: [45, 45], maxZoom: 10 });
      }

      // Render clickable waypoint sidebar
      const listEl = document.getElementById('map-waypoints');
      if (listEl) {
        listEl.innerHTML = filtered.map((wp) => `
          <button type="button" data-fly-wp="${wp.id}" class="w-full text-left p-3.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 hover:border-ember/60 transition flex items-start gap-3">
            <span class="w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-sm bg-white/10">${wp.iconLabel}</span>
            <div class="min-w-0 flex-1">
              <div class="flex items-center justify-between gap-2">
                <span class="font-semibold text-sm text-white truncate">${wp.name}</span>
                <span class="font-mono text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-emeraldbrand-light shrink-0">${wp.badge}</span>
              </div>
              <div class="font-mono text-[11px] text-white/60 truncate mt-0.5">${wp.subtitle}</div>
            </div>
          </button>
        `).join('');
      }
    }

    // Circuit button events
    document.getElementById('map-circuit-tabs')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-map-circuit]');
      if (!btn) return;
      document.querySelectorAll('.map-circuit-btn').forEach((b) => {
        const active = b === btn;
        b.className = active
          ? 'map-circuit-btn px-3.5 py-2 rounded-full text-xs font-semibold bg-ember text-white transition'
          : 'map-circuit-btn px-3.5 py-2 rounded-full text-xs font-semibold bg-white/10 hover:bg-white/20 text-white transition';
      });
      renderCircuit(btn.dataset.mapCircuit);
    });

    // Waypoint sidebar flyTo
    document.getElementById('map-waypoints')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-fly-wp]');
      if (!btn) return;
      const wp = WAYPOINTS.find((w) => w.id === btn.dataset.flyWp);
      const marker = markerById[btn.dataset.flyWp];
      if (!wp || !marker) return;
      map.flyTo(wp.coords, 10, { duration: 0.9 });
      setTimeout(() => marker.openPopup(), 450);
    });

    // Basemap switcher
    document.querySelectorAll('.basemap-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = BASEMAPS[btn.dataset.basemap];
        if (!next || next === activeTileLayer) return;
        map.removeLayer(activeTileLayer);
        next.addTo(map);
        activeTileLayer = next;
        document.querySelectorAll('.basemap-btn').forEach((b) => {
          b.className = b === btn
            ? 'basemap-btn px-3 py-1 rounded-full text-[11px] font-mono bg-ember text-white'
            : 'basemap-btn px-3 py-1 rounded-full text-[11px] font-mono text-white/80 hover:text-white';
        });
      });
    });

    // Fix Leaflet gray tiles if the map lives inside a toggled tab
    const tabContainer = mapEl.closest('.tab-content');
    if (tabContainer && typeof MutationObserver !== 'undefined') {
      new MutationObserver(() => {
        if (!tabContainer.classList.contains('hidden')) {
          setTimeout(() => map.invalidateSize(), 120);
        }
      }).observe(tabContainer, { attributes: true, attributeFilter: ['class'] });
    }

    renderCircuit('all');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initExpeditionMap);
  } else {
    initExpeditionMap();
  }
})();
