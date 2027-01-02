/* Tehillah Travels — Interactive Leaflet Expedition Map */
(function () {
  'use strict';

  const CARTO_API_KEY = 'cb1_5yty_1_0d8b116424536f8cb85fe68c';
  const mapEl = document.getElementById('tehillah-leaflet-map');
  if (!mapEl || typeof L === 'undefined') return;

  let mapInstance = null;

  function initExpeditionMap() {
    if (mapInstance || mapEl._leaflet_id) return;

    const DATA = window.TEHILLAH_DATA || { safaris: [], rwenzori: [] };
    const findSafari = (id) => (DATA.safaris || []).find((s) => s.id === id);
    const findTrek = (id) => (DATA.rwenzori || []).find((r) => r.id === id);

    // Verified Uganda expedition waypoints
    const WAYPOINTS = [
      {
        id: 'kakyeera-lodge',
        name: 'Nshara Bay Resort',
        subtitle: 'Partner of Tehillah Travels · Lake Kakyeera Peninsula',
        coords: [-0.5589, 31.1318],
        type: 'lodge',
        badge: 'Basecamp',
        iconLabel: 'NB',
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
        iconLabel: 'MB',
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
        iconLabel: 'NI',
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
        iconLabel: 'QE',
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
        iconLabel: 'RT',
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
        iconLabel: 'MP',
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
        iconLabel: 'SF',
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
        iconLabel: 'KV',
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
        iconLabel: 'MF',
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
      dark: L.tileLayer(`https://basemaps.cartocdn.com/rastertiles/dark_all/{z}/{x}/{y}{r}.png?key=${encodeURIComponent(CARTO_API_KEY)}`, {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, &copy; <a href="https://carto.com/attributions">CARTO</a>'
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
    mapInstance = map;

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

    function enquiryLabel(wp) {
      if (wp.bookKind === 'lodge') return 'a stay at Nshara Bay Resort';
      if (wp.bookKind === 'rwenzori') return `the ${findTrek(wp.bookId)?.name || wp.name}`;
      return `the ${findSafari(wp.bookId)?.title || wp.name}`;
    }

    function popupHtml(wp) {
      const detailBtn = wp.detailKind === 'lodge'
        ? `<a href="#cottages" class="inline-flex items-center justify-center px-3 py-1.5 rounded-full bg-[#1b4a27] text-white text-[11px] font-semibold">Explore Lodge</a>`
        : wp.detailKind === 'rwenzori'
          ? `<a href="#rwenzori" class="inline-flex items-center justify-center px-3 py-1.5 rounded-full bg-[#1b4a27] text-white text-[11px] font-semibold">View Rwenzori Treks</a>`
          : `<button type="button" data-map-dossier="${wp.detailId}" class="px-3 py-1.5 rounded-full bg-[#1b4a27] text-white text-[11px] font-semibold">View Dossier</button>`;
      const whatsappHref = `https://wa.me/256774147056?text=${encodeURIComponent('Hello Tehillah Travels, I would like to book or enquire about ' + enquiryLabel(wp) + '.')}`;

      return `
        <div class="font-sans text-slate-900 bg-white">
          <div class="relative h-28 bg-slate-200">
            ${window.TehillahImages ? window.TehillahImages.pictureMarkup(wp.image, { alt: wp.name, className: 'w-full h-full object-cover', sizes: '260px', loading: 'lazy' }) : '<img src="' + wp.image + '" alt="' + wp.name + '" class="w-full h-full object-cover" loading="lazy" decoding="async">'}
            <span class="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-black/75 text-white text-[10px] font-mono">${wp.badge}</span>
          </div>
          <div class="p-3 space-y-1.5">
            <div class="text-[10px] font-mono uppercase tracking-wider text-amber-700 font-semibold">${wp.subtitle}</div>
            <h4 class="font-bold text-sm leading-snug text-slate-900">${wp.name}</h4>
            <p class="text-xs text-slate-600 leading-relaxed">${wp.summary}</p>
            <div class="flex flex-wrap gap-1.5 pt-2">
              ${detailBtn}
              <a href="${whatsappHref}" target="_blank" rel="noopener" class="inline-flex items-center justify-center px-3 py-1.5 rounded-full bg-[#D96B27] text-white text-[11px] font-semibold">Book / Enquire</a>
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

    // Safari dossier buttons inside Leaflet popups
    document.addEventListener('click', (e) => {
      const dossierBtn = e.target.closest ? e.target.closest('[data-map-dossier]') : null;
      if (!dossierBtn) return;
      e.preventDefault();
      const index = (DATA.safaris || []).findIndex((s) => s.id === dossierBtn.dataset.mapDossier);
      if (index < 0 || typeof window.openDossier !== 'function') return;
      map.closePopup();
      window.openDossier(index);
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

    renderCircuit('all');
  }

  function isHomeVisible() {
    const home = document.getElementById('home');
    return document.documentElement.dataset.page === 'home' && !!home && !home.hidden;
  }

  function activateMap() {
    if (!isHomeVisible()) return;
    if (!mapInstance) initExpeditionMap();
    if (!mapInstance) return;
    window.requestAnimationFrame(function () {
      if (mapInstance && isHomeVisible()) mapInstance.invalidateSize();
    });
  }

  document.addEventListener('tehillah:route', function (event) {
    const detail = event.detail || {};
    if (detail.page === 'home') {
      activateMap();
    } else if (mapInstance) {
      mapInstance.closePopup();
    }
  });

  let resizeFrame = 0;
  window.addEventListener('resize', function () {
    if (!mapInstance || !isHomeVisible()) return;
    window.cancelAnimationFrame(resizeFrame);
    resizeFrame = window.requestAnimationFrame(function () {
      if (mapInstance && isHomeVisible()) mapInstance.invalidateSize();
    });
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', activateMap, { once: true });
  } else {
    activateMap();
  }
})();
