(function () {
  'use strict';

  var header = document.getElementById('site-header');

  /* Header shadow on scroll */
  if (header) {
    var updateHeader = function () {
      header.classList.toggle('is-scrolled', window.scrollY > 8);
    };
    updateHeader();
    window.addEventListener('scroll', updateHeader, { passive: true });
  }

  /* Mobile navigation drawer */
  var navToggle = document.querySelector('.nav-toggle');
  var mobileNav = document.getElementById('mobile-nav');
  if (navToggle && mobileNav) {
    var setNav = function (open) {
      navToggle.setAttribute('aria-expanded', String(open));
      navToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
      mobileNav.hidden = !open;
      document.documentElement.classList.toggle('nav-open', open);
    };

    setNav(false);

    navToggle.addEventListener('click', function () {
      setNav(mobileNav.hidden);
    });

    mobileNav.addEventListener('click', function (event) {
      if (event.target.closest('a')) {
        setNav(false);
      }
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && !mobileNav.hidden) {
        setNav(false);
        navToggle.focus();
      }
    });

    document.addEventListener('click', function (event) {
      if (!mobileNav.hidden && header && !header.contains(event.target)) {
        setNav(false);
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 1023 && !mobileNav.hidden) {
        setNav(false);
      }
    });
  }

  /* Accurate active section highlighting on scroll */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.site-nav__link'));
  if (navLinks.length) {
    var sections = navLinks
      .map(function (link) {
        var href = link.getAttribute('href');
        return href ? { link: link, target: document.querySelector(href) } : null;
      })
      .filter(function (item) {
        return item && item.target;
      });

    var ticking = false;
    var updateActiveNav = function () {
      ticking = false;
      var headerHeight = header ? header.offsetHeight : 72;
      var scrollRef = window.scrollY + headerHeight + 80;
      var activeLink = null;

      for (var i = 0; i < sections.length; i++) {
        var top = sections[i].target.getBoundingClientRect().top + window.scrollY;
        if (scrollRef >= top) {
          activeLink = sections[i].link;
        }
      }

      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24 && sections.length) {
        activeLink = sections[sections.length - 1].link;
      }

      sections.forEach(function (item) {
        var isCurrent = item.link === activeLink;
        item.link.classList.toggle('is-active', isCurrent);
        if (isCurrent) {
          item.link.setAttribute('aria-current', 'location');
        } else {
          item.link.removeAttribute('aria-current');
        }
      });
    };

    var requestNavUpdate = function () {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateActiveNav);
      }
    };

    updateActiveNav();
    window.addEventListener('scroll', requestNavUpdate, { passive: true });
    window.addEventListener('resize', requestNavUpdate, { passive: true });
  }

  /* Countdown to flag-off: Sunday, 31 January 2027, 5:00 AM IST */
  var clock = document.querySelector('.countdown__clock');
  if (clock) {
    var targetTime = new Date('2027-01-31T05:00:00+05:30').getTime();
    var units = {
      days: clock.querySelector('[data-unit="days"]'),
      hours: clock.querySelector('[data-unit="hours"]'),
      minutes: clock.querySelector('[data-unit="minutes"]'),
      seconds: clock.querySelector('[data-unit="seconds"]')
    };
    var countLabel = document.querySelector('.countdown__label');

    var pad = function (value) {
      return value < 10 ? '0' + value : String(value);
    };

    var setText = function (el, value) {
      if (el && el.textContent !== value) {
        el.textContent = value;
      }
    };

    var tick = function () {
      var diff = targetTime - Date.now();
      if (diff <= 0) {
        setText(units.days, '00');
        setText(units.hours, '00');
        setText(units.minutes, '00');
        setText(units.seconds, '00');
        if (countLabel) {
          countLabel.textContent = 'Race Day Has Arrived';
        }
        return;
      }
      var total = Math.floor(diff / 1000);
      setText(units.days, pad(Math.floor(total / 86400)));
      setText(units.hours, pad(Math.floor((total % 86400) / 3600)));
      setText(units.minutes, pad(Math.floor((total % 3600) / 60)));
      setText(units.seconds, pad(total % 60));
    };

    tick();
    window.setInterval(tick, 1000);
  }

  /* Print Brochure button */
  var printButtons = document.querySelectorAll('[data-print-brochure]');
  Array.prototype.forEach.call(printButtons, function (button) {
    button.addEventListener('click', function () {
      window.print();
    });
  });

  /* Dual-Poster Lightbox */
  var dialog = document.getElementById('poster-dialog');
  var dialogImg = document.getElementById('poster-dialog-img');
  var dialogCaption = document.getElementById('poster-dialog-title');

  var posterCatalog = {
    wide: {
      src: 'assets/img/poster-wide-2200.jpg',
      width: 2200,
      height: 1200,
      alt: 'Run For Nature 2027 Like Pari Season 1 official wide banner — 10km and 5km Green Run, Sunday 31st January 2027, Chhatrapati SambhajiNagar',
      caption: 'Official Event Banner · 10km & 5km Green Run · Sunday, 31 January 2027'
    },
    square: {
      src: 'assets/img/poster-square-1200.jpg',
      width: 1200,
      height: 1200,
      alt: 'Run For Nature 2027 Like Pari Season 1 official square event poster — 10km and 5km Green Run, Sunday 31st January 2027, Chhatrapati SambhajiNagar',
      caption: 'Official Square Event Poster · Run. Live. Inspire!'
    }
  };

  if (dialog && dialogImg && typeof dialog.showModal === 'function') {
    var openers = document.querySelectorAll('[data-open-poster]');
    var switchers = dialog.querySelectorAll('[data-poster-switch]');
    var lastTrigger = null;

    var setActivePoster = function (key) {
      var data = posterCatalog[key] || posterCatalog.wide;
      dialogImg.src = data.src;
      dialogImg.width = data.width;
      dialogImg.height = data.height;
      dialogImg.alt = data.alt;
      if (dialogCaption) {
        dialogCaption.textContent = data.caption;
      }
      Array.prototype.forEach.call(switchers, function (tab) {
        var active = tab.getAttribute('data-poster-switch') === key;
        tab.classList.toggle('is-active', active);
        tab.setAttribute('aria-selected', String(active));
      });
    };

    Array.prototype.forEach.call(openers, function (button) {
      button.addEventListener('click', function () {
        lastTrigger = button;
        var posterKey = button.getAttribute('data-open-poster') || 'wide';
        setActivePoster(posterKey);
        document.documentElement.classList.add('dialog-open');
        dialog.showModal();
        dialog.focus({ preventScroll: true });
      });
    });

    Array.prototype.forEach.call(switchers, function (tab) {
      tab.addEventListener('click', function () {
        setActivePoster(tab.getAttribute('data-poster-switch'));
      });
    });

    var closeButton = dialog.querySelector('[data-close-dialog]');
    if (closeButton) {
      closeButton.addEventListener('click', function () {
        dialog.close();
      });
    }

    dialog.addEventListener('click', function (event) {
      if (event.target === dialog) {
        dialog.close();
      }
    });

    dialog.addEventListener('close', function () {
      document.documentElement.classList.remove('dialog-open');
      if (lastTrigger) {
        lastTrigger.focus();
        lastTrigger = null;
      }
    });
  }
})();
