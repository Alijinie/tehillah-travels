(function () {
  'use strict';

  var manifest = window.TEHILLAH_IMAGES || {};

  function escapeAttr(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  function optBase(src) {
    return String(src || '').replace(/^assets\/images\//, 'assets/images/opt/').replace(/\.[^/.]+$/, '');
  }

  function variantUrl(src, width, format) {
    return optBase(src) + '-' + width + '.' + (format === 'jpg' ? 'jpg' : format);
  }

  function srcsetFor(src, format) {
    var info = manifest[src];
    if (!info || !info.widths || !info.widths.length) return '';
    return info.widths.map(function (width) {
      return variantUrl(src, width, format) + ' ' + width + 'w';
    }).join(', ');
  }

  function fallbackUrl(src) {
    var info = manifest[src];
    if (!info) return src || '';
    return variantUrl(src, info.fallback, 'jpg');
  }

  function pictureMarkup(src, opts) {
    opts = opts || {};
    var info = manifest[src];
    var className = opts.className == null ? '' : String(opts.className);
    var alt = opts.alt == null ? '' : String(opts.alt);
    var sizes = opts.sizes || '100vw';
    var loading = opts.loading || 'lazy';
    var decoding = opts.decoding || 'async';
    var attrs = '';
    if (opts.id) attrs += ' id="' + escapeAttr(opts.id) + '"';
    if (className) attrs += ' class="' + escapeAttr(className) + '"';
    attrs += ' alt="' + escapeAttr(alt) + '"';
    if (opts.draggable === false) attrs += ' draggable="false"';
    if (opts.fetchpriority) attrs += ' fetchpriority="' + escapeAttr(opts.fetchpriority) + '"';
    if (opts.dataNoSpinner) attrs += ' data-no-spinner';
    if (opts.extraAttrs) attrs += ' ' + String(opts.extraAttrs);
    attrs += ' loading="' + escapeAttr(loading) + '" decoding="' + escapeAttr(decoding) + '"';

    if (info) {
      var avif = srcsetFor(src, 'avif');
      var webp = srcsetFor(src, 'webp');
      return '<picture>' +
        '<source type="image/avif" srcset="' + escapeAttr(avif) + '" sizes="' + escapeAttr(sizes) + '">' +
        '<source type="image/webp" srcset="' + escapeAttr(webp) + '" sizes="' + escapeAttr(sizes) + '">' +
        '<img' + attrs + ' width="' + info.width + '" height="' + info.height + '" src="' + escapeAttr(fallbackUrl(src)) + '">' +
        '</picture>';
    }
    if (opts.width != null) attrs += ' width="' + escapeAttr(opts.width) + '"';
    if (opts.height != null) attrs += ' height="' + escapeAttr(opts.height) + '"';
    return '<img' + attrs + ' src="' + escapeAttr(src || '') + '">';
  }

  function ensurePicture(img) {
    var picture = img.closest ? img.closest('picture') : null;
    if (picture) return picture;
    picture = document.createElement('picture');
    if (img.parentNode) {
      img.parentNode.insertBefore(picture, img);
      picture.appendChild(img);
    }
    return picture;
  }

  function setOptionalAttribute(img, name, value) {
    if (value == null) return;
    if (value === false) {
      img.removeAttribute(name);
    } else {
      img.setAttribute(name, String(value));
    }
  }

  function updateImage(img, src, opts) {
    if (!img) return null;
    opts = opts || {};
    var info = manifest[src];
    var targetSrc = info ? fallbackUrl(src) : (src || '');
    var previousSrc = img.getAttribute('src');
    var picture = ensurePicture(img);

    Array.prototype.forEach.call(picture.querySelectorAll('source'), function (source) {
      source.remove();
    });

    if (info) {
      var sizes = opts.sizes || '100vw';
      var avif = document.createElement('source');
      avif.type = 'image/avif';
      avif.setAttribute('srcset', srcsetFor(src, 'avif'));
      avif.setAttribute('sizes', sizes);
      var webp = document.createElement('source');
      webp.type = 'image/webp';
      webp.setAttribute('srcset', srcsetFor(src, 'webp'));
      webp.setAttribute('sizes', sizes);
      picture.insertBefore(webp, img);
      picture.insertBefore(avif, webp);
      img.removeAttribute('srcset');
      img.removeAttribute('sizes');
      img.src = targetSrc;
      img.width = info.width;
      img.height = info.height;
    } else {
      img.removeAttribute('srcset');
      img.removeAttribute('sizes');
      img.src = targetSrc;
      if (opts.width != null) img.setAttribute('width', String(opts.width));
      if (opts.height != null) img.setAttribute('height', String(opts.height));
    }

    if (opts.className != null) img.className = String(opts.className);
    if (opts.alt != null) img.alt = String(opts.alt);
    if (opts.id != null) img.id = String(opts.id);
    if (opts.loading != null) img.setAttribute('loading', String(opts.loading));
    if (opts.decoding != null) img.setAttribute('decoding', String(opts.decoding));
    else if (!img.hasAttribute('decoding')) img.setAttribute('decoding', 'async');
    if (opts.fetchpriority !== undefined) setOptionalAttribute(img, 'fetchpriority', opts.fetchpriority);
    if (opts.draggable === false) img.setAttribute('draggable', 'false');
    resetForNewSource(img);
    if (previousSrc === targetSrc && img.complete && img.naturalWidth > 0) markLoaded(img);
    return img;
  }

  function preloadLcp(src) {
    if (!manifest[src]) return;
    var existing = document.querySelector('link[data-tehillah-preload]');
    if (existing) {
      if (existing.getAttribute('data-tehillah-preload') === src) return;
      existing.remove();
    }
    var link = document.createElement('link');
    link.rel = 'preload';
    link.as = 'image';
    link.type = 'image/avif';
    link.setAttribute('imagesrcset', srcsetFor(src, 'avif'));
    link.setAttribute('imagesizes', '100vw');
    link.setAttribute('fetchpriority', 'high');
    link.setAttribute('data-tehillah-preload', src);
    document.head.appendChild(link);
  }

  function isTrackedImage(img) {
    if (!img || img.tagName !== 'IMG') return false;
    if (img.hasAttribute('data-no-spinner')) return false;
    if (img.classList.contains('leaflet-tile') || img.classList.contains('leaflet-marker-icon') || img.classList.contains('leaflet-marker-shadow')) return false;
    var src = img.getAttribute('src');
    if (src && /\.svg(?:[?#]|$)/i.test(src)) return false;
    return true;
  }

  function hasSource(img) {
    var src = img.getAttribute('src');
    var srcset = img.getAttribute('srcset');
    if ((src && src.trim()) || (srcset && srcset.trim())) return true;
    var picture = img.closest ? img.closest('picture') : null;
    if (!picture) return false;
    var sources = picture.querySelectorAll('source');
    for (var i = 0; i < sources.length; i += 1) {
      if ((sources[i].getAttribute('srcset') || '').trim()) return true;
    }
    return false;
  }

  function markLoaded(img) {
    if (!isTrackedImage(img)) return;
    img.classList.remove('img-loading', 'img-error');
    img.classList.add('img-loaded');
  }

  function markError(img) {
    if (!isTrackedImage(img)) return;
    img.classList.remove('img-loading', 'img-loaded');
    img.classList.add('img-error');
  }

  function markLoading(img, checkComplete) {
    if (!isTrackedImage(img)) return;
    if (!hasSource(img)) {
      img.classList.remove('img-loading', 'img-loaded', 'img-error');
      return;
    }
    if (checkComplete && img.complete && img.naturalWidth > 0) {
      markLoaded(img);
      return;
    }
    img.classList.remove('img-loaded', 'img-error');
    img.classList.add('img-loading');
  }

  function resetForNewSource(img) {
    if (!isTrackedImage(img)) return;
    img.classList.remove('img-loading', 'img-loaded', 'img-error');
    if (!hasSource(img)) return;
    img.classList.add('img-loading');
  }

  function scan(root) {
    root = root || document;
    if (root.tagName === 'IMG') {
      markLoading(root, true);
      return;
    }
    if (!root.querySelectorAll) return;
    var images = root.querySelectorAll('img');
    for (var i = 0; i < images.length; i += 1) markLoading(images[i], true);
  }

  document.addEventListener('load', function (event) {
    var target = event.target;
    if (target && target.tagName === 'IMG') markLoaded(target);
  }, true);

  document.addEventListener('error', function (event) {
    var target = event.target;
    if (target && target.tagName === 'IMG') markError(target);
  }, true);

  var observer = new MutationObserver(function (mutations) {
    for (var i = 0; i < mutations.length; i += 1) {
      var mutation = mutations[i];
      if (mutation.type === 'attributes') {
        if (mutation.target && mutation.target.tagName === 'IMG') resetForNewSource(mutation.target);
        continue;
      }
      for (var j = 0; j < mutation.addedNodes.length; j += 1) {
        var node = mutation.addedNodes[j];
        if (!node || node.nodeType !== 1) continue;
        if (node.tagName === 'IMG') markLoading(node, true);
        else if (node.querySelectorAll) {
          var images = node.querySelectorAll('img');
          for (var k = 0; k < images.length; k += 1) markLoading(images[k], true);
        }
      }
    }
  });

  if (document.documentElement) {
    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['src', 'srcset', 'data-no-spinner']
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { scan(document); }, { once: true });
  } else {
    scan(document);
  }
  window.addEventListener('pageshow', function () { scan(document); });

  window.TehillahImages = {
    manifest: manifest,
    optBase: optBase,
    variantUrl: variantUrl,
    srcsetFor: srcsetFor,
    fallbackUrl: fallbackUrl,
    pictureMarkup: pictureMarkup,
    updateImage: updateImage,
    preloadLcp: preloadLcp,
    scan: scan
  };
})();
