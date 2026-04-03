// =============================================================================
// HEADER JS
// World Police Summit 2026
// =============================================================================

document.addEventListener('DOMContentLoaded', function () {

  var header = document.getElementById('site-header');
  if (!header) return;

  var hamburger = header.querySelector('.header__hamburger');
  var mobileMenu = header.querySelector('.mobile-menu');
  var mobileLinks = header.querySelectorAll('.mobile-nav__link');
  var dropdownItems = header.querySelectorAll('.nav__item--dropdown');
  var langSwitcher = document.getElementById('lang-switcher');
  var langBtn = langSwitcher ? langSwitcher.querySelector('.lang-switcher__btn') : null;
  var langDropdown = langSwitcher ? langSwitcher.querySelector('.lang-dropdown') : null;
  var searchBtn = header.querySelector('.header__search');
  var searchBar = document.getElementById('search-bar');
  var searchInput = searchBar ? searchBar.querySelector('.search-bar__input') : null;
  var searchClose = searchBar ? searchBar.querySelector('.search-bar__close') : null;

  // ---------------------------------------------------------------------------
  // 1. Scroll — add .scrolled when scrollY > 20
  // ---------------------------------------------------------------------------

  function handleScroll() {
    if (window.scrollY > 20) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll(); // run once on load

  // ---------------------------------------------------------------------------
  // 2. Dropdowns — desktop hover, mobile/touch click
  // ---------------------------------------------------------------------------

  var isTouchDevice = function () {
    return ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
  };

  dropdownItems.forEach(function (item) {
    var trigger = item.querySelector('.nav__link--has-dropdown');
    if (!trigger) return;

    // Desktop hover — handled by CSS :hover, but also manage .open for touch
    item.addEventListener('mouseenter', function () {
      if (!isTouchDevice()) return;
    });

    item.addEventListener('mouseleave', function () {
      if (!isTouchDevice()) return;
      item.classList.remove('open');
    });

    // Click / tap — toggle .open on touch devices or when not desktop hover
    trigger.addEventListener('click', function (e) {
      // On desktop (non-touch), let CSS :hover handle it; block navigation only
      if (!isTouchDevice() && window.innerWidth >= 1024) {
        // Allow dropdown to be toggled by click on desktop as well
        e.preventDefault();
        var isOpen = item.classList.contains('open');
        // Close all other dropdowns
        dropdownItems.forEach(function (el) { el.classList.remove('open'); });
        if (!isOpen) {
          item.classList.add('open');
        }
        return;
      }

      // Mobile: toggle
      e.preventDefault();
      var isOpen = item.classList.contains('open');
      dropdownItems.forEach(function (el) { el.classList.remove('open'); });
      if (!isOpen) {
        item.classList.add('open');
      }
    });
  });

  // Close dropdowns when clicking outside
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.nav__item--dropdown')) {
      dropdownItems.forEach(function (el) { el.classList.remove('open'); });
    }
    if (langSwitcher && !e.target.closest('#lang-switcher')) {
      closeLangDropdown();
    }
  });

  // ---------------------------------------------------------------------------
  // 3. Language Switcher
  // ---------------------------------------------------------------------------

  function openLangDropdown() {
    if (!langSwitcher) return;
    langSwitcher.classList.add('open');
    if (langBtn) langBtn.setAttribute('aria-expanded', 'true');
  }

  function closeLangDropdown() {
    if (!langSwitcher) return;
    langSwitcher.classList.remove('open');
    if (langBtn) langBtn.setAttribute('aria-expanded', 'false');
  }

  if (langBtn) {
    langBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      if (langSwitcher.classList.contains('open')) {
        closeLangDropdown();
      } else {
        dropdownItems.forEach(function (el) { el.classList.remove('open'); });
        openLangDropdown();
      }
    });
  }

  if (langDropdown) {
    langDropdown.querySelectorAll('.lang-dropdown__item').forEach(function (item) {
      item.addEventListener('click', function () {
        var flag = item.getAttribute('data-flag');
        var lang = item.getAttribute('data-lang');
        // Update button display
        if (langBtn) {
          langBtn.querySelector('.lang-switcher__flag').textContent = flag;
          langBtn.querySelector('.lang-switcher__label').textContent = lang;
        }
        // Mark active
        langDropdown.querySelectorAll('.lang-dropdown__item').forEach(function (el) {
          el.classList.remove('lang-dropdown__item--active');
        });
        item.classList.add('lang-dropdown__item--active');
        closeLangDropdown();
      });
    });
  }

  // ---------------------------------------------------------------------------
  // 4. Search Bar — slide down from header
  // ---------------------------------------------------------------------------

  function openSearch() {
    header.classList.add('search-open');
    if (searchBar) searchBar.setAttribute('aria-hidden', 'false');
    // Enable tabbing into bar elements
    if (searchBar) searchBar.querySelectorAll('[tabindex="-1"]').forEach(function(el) { el.setAttribute('tabindex', '0'); });
    setTimeout(function () {
      if (searchInput) searchInput.focus();
    }, 420);
  }

  function closeSearch() {
    header.classList.remove('search-open');
    if (searchBar) searchBar.setAttribute('aria-hidden', 'true');
    if (searchBar) searchBar.querySelectorAll('[tabindex="0"]').forEach(function(el) { el.setAttribute('tabindex', '-1'); });
    if (searchInput) searchInput.value = '';
  }

  if (searchBtn) {
    searchBtn.addEventListener('click', function () {
      if (header.classList.contains('search-open')) {
        closeSearch();
      } else {
        closeLangDropdown();
        dropdownItems.forEach(function (el) { el.classList.remove('open'); });
        openSearch();
      }
    });
  }

  if (searchClose) {
    searchClose.addEventListener('click', closeSearch);
  }

  // Close bar when clicking outside the header
  document.addEventListener('click', function (e) {
    if (header.classList.contains('search-open') && !e.target.closest('#site-header')) {
      closeSearch();
    }
  });

  // ---------------------------------------------------------------------------
  // 5. Hamburger — toggle .mobile-open on header
  // ---------------------------------------------------------------------------

  function openMobileMenu() {
    header.classList.add('mobile-open');
    document.body.style.overflow = 'hidden';
    if (hamburger) {
      hamburger.setAttribute('aria-expanded', 'true');
      hamburger.setAttribute('aria-label', 'Close menu');
    }
    if (mobileMenu) {
      mobileMenu.setAttribute('aria-hidden', 'false');
    }
  }

  function closeMobileMenu() {
    header.classList.remove('mobile-open');
    document.body.style.overflow = '';
    if (hamburger) {
      hamburger.setAttribute('aria-expanded', 'false');
      hamburger.setAttribute('aria-label', 'Open menu');
    }
    if (mobileMenu) {
      mobileMenu.setAttribute('aria-hidden', 'true');
    }
    // Reset any open accordion dropdowns
    header.querySelectorAll('.mobile-nav__item--dropdown.is-open').forEach(function (item) {
      item.classList.remove('is-open');
      var sub = item.querySelector('.mobile-nav__sub');
      if (sub) sub.setAttribute('aria-hidden', 'true');
      var tog = item.querySelector('.mobile-nav__toggle');
      if (tog) tog.setAttribute('aria-expanded', 'false');
    });
  }

  if (hamburger) {
    hamburger.addEventListener('click', function () {
      var isOpen = header.classList.contains('mobile-open');
      if (isOpen) {
        closeMobileMenu();
      } else {
        openMobileMenu();
      }
    });
  }

  // ---------------------------------------------------------------------------
  // 4. Close mobile menu when a non-dropdown nav link is clicked
  // ---------------------------------------------------------------------------

  mobileLinks.forEach(function (link) {
    // Only close menu for plain links, not dropdown toggles
    if (!link.classList.contains('mobile-nav__toggle')) {
      link.addEventListener('click', function () {
        closeMobileMenu();
      });
    }
  });

  // ---------------------------------------------------------------------------
  // 4b. Mobile accordion dropdowns
  // ---------------------------------------------------------------------------

  // Stamp --i index on every sub-link for CSS stagger delay
  header.querySelectorAll('.mobile-nav__item--dropdown').forEach(function (item) {
    item.querySelectorAll('.mobile-nav__sub-link').forEach(function (link, idx) {
      link.style.setProperty('--i', idx);
    });
  });

  var mobileToggles = header.querySelectorAll('.mobile-nav__toggle');

  mobileToggles.forEach(function (toggle) {
    toggle.addEventListener('click', function () {
      var parentItem = toggle.closest('.mobile-nav__item--dropdown');
      var sub = parentItem ? parentItem.querySelector('.mobile-nav__sub') : null;
      var isOpen = parentItem && parentItem.classList.contains('is-open');

      // Close all other open dropdowns (accordion behaviour)
      header.querySelectorAll('.mobile-nav__item--dropdown.is-open').forEach(function (openItem) {
        if (openItem !== parentItem) {
          openItem.classList.remove('is-open');
          var openSub = openItem.querySelector('.mobile-nav__sub');
          if (openSub) openSub.setAttribute('aria-hidden', 'true');
          var openToggle = openItem.querySelector('.mobile-nav__toggle');
          if (openToggle) openToggle.setAttribute('aria-expanded', 'false');
        }
      });

      // Toggle this dropdown
      if (parentItem) {
        parentItem.classList.toggle('is-open', !isOpen);
        toggle.setAttribute('aria-expanded', String(!isOpen));
        if (sub) sub.setAttribute('aria-hidden', String(isOpen));
      }
    });
  });

  // Sub-links close the whole mobile menu
  header.querySelectorAll('.mobile-nav__sub-link').forEach(function (link) {
    link.addEventListener('click', function () {
      closeMobileMenu();
    });
  });

  // ---------------------------------------------------------------------------
  // 5. Close on Escape key
  // ---------------------------------------------------------------------------

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      closeMobileMenu();
      closeSearch();
      closeLangDropdown();
      dropdownItems.forEach(function (el) { el.classList.remove('open'); });
    }
  });

  // ---------------------------------------------------------------------------
  // Close mobile menu if window resizes to desktop width
  // ---------------------------------------------------------------------------

  window.addEventListener('resize', function () {
    if (window.innerWidth >= 1024) {
      closeMobileMenu();
    }
  });

});
