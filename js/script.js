$(function () {
  const header = document.querySelector('.land_kley_site-header');
  const headerSlot = document.querySelector('.land_kley_site-header-slot');
  let hideHeaderTimeout;
  let showHeaderFrame = null;

  function resetFixedHeader() {
    clearTimeout(hideHeaderTimeout);
    cancelAnimationFrame(showHeaderFrame);
    showHeaderFrame = null;
    header.classList.remove('land_kley_site-header--fixed', 'land_kley_site-header--visible');
    header.style.transition = '';
    headerSlot.style.height = '';
    document.documentElement.style.setProperty('--land_kley_header-height', header.offsetHeight + 'px');
  }

  function updateFixedHeader() {
    if (window.scrollY <= 1) {
      resetFixedHeader();
      return;
    }

    const shouldShow = window.scrollY > 100;

    if (shouldShow) {
      clearTimeout(hideHeaderTimeout);

      if (!header.classList.contains('land_kley_site-header--fixed')) {
        headerSlot.style.height = header.offsetHeight + 'px';
        header.style.transition = 'none';
        header.classList.add('land_kley_site-header--fixed');
        // Paint the off-screen position before starting the entrance transition.
        showHeaderFrame = requestAnimationFrame(function () {
          showHeaderFrame = requestAnimationFrame(function () {
            header.style.transition = '';
            header.classList.add('land_kley_site-header--visible');
            showHeaderFrame = null;
          });
        });
      } else if (showHeaderFrame === null) {
        header.classList.add('land_kley_site-header--visible');
      }
    } else if (showHeaderFrame !== null) {
      resetFixedHeader();
    } else if (header.classList.contains('land_kley_site-header--visible')) {
      header.classList.remove('land_kley_site-header--visible');

      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        resetFixedHeader();
      } else {
        hideHeaderTimeout = setTimeout(resetFixedHeader, 300);
      }
    }

    document.documentElement.style.setProperty('--land_kley_header-height', header.offsetHeight + 'px');
  }

  window.addEventListener('scroll', updateFixedHeader, { passive: true });
  window.addEventListener('resize', function () {
    clearTimeout(hideHeaderTimeout);
    resetFixedHeader();
    updateFixedHeader();
  });
  updateFixedHeader();

  const accordionItems = [...document.querySelectorAll('.land_kley_information__item')];
  const expandedItems = new WeakMap();

  function setAccordionOpen(details, opening) {
    const panel = details.querySelector('.land_kley_information__panel');
    expandedItems.set(details, opening);
    $(panel).stop(true, false);

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      details.open = opening;
      panel.style.height = '';
      panel.style.overflow = '';
      return;
    }

    if (opening && !details.open) {
      details.open = true;
      panel.style.height = '0px';
    } else {
      panel.style.height = panel.getBoundingClientRect().height + 'px';
    }
    panel.style.overflow = 'hidden';

    $(panel).animate({ height: opening ? panel.scrollHeight : 0 }, 300, function () {
      if (!opening) details.open = false;
      panel.style.height = '';
      panel.style.overflow = '';
    });
  }

  accordionItems.forEach(function (details) {
    expandedItems.set(details, details.open);

    $(details.querySelector('summary')).on('click', function (event) {
      event.preventDefault();
      const opening = !expandedItems.get(details);

      if (opening) {
        accordionItems.forEach(function (other) {
          if (other !== details && expandedItems.get(other)) {
            setAccordionOpen(other, false);
          }
        });
      }

      setAccordionOpen(details, opening);
    });
  });

  $('.land_kley_site-header__toggle').on('click', function () {
    $('.land_kley_site-header').addClass('land_kley_site-header--menu-open');
    $(this).attr('aria-expanded', 'true');
    $('.land_kley_site-header__close').trigger('focus');
  });

  $('.land_kley_site-header__close, .land_kley_site-header__nav a').on('click', function () {
    if ($('.land_kley_site-header').hasClass('land_kley_site-header--menu-open')) {
      $('.land_kley_site-header').removeClass('land_kley_site-header--menu-open');
      $('.land_kley_site-header__toggle').attr('aria-expanded', 'false').trigger('focus');
    }
  });

  $(document).on('keydown', function (event) {
    if (event.key === 'Escape' && $('.land_kley_site-header').hasClass('land_kley_site-header--menu-open') && !$('.land_kley_product-popup').is('[open]')) {
      $('.land_kley_site-header__close').trigger('click');
    }
  });

  $('.land_kley_product__open').on('click', function () {
    const popup = document.getElementById(this.getAttribute('aria-controls'));
    popup.showModal();
    popup.querySelector('.land_kley_product-popup__content').scrollTop = 0;
  });

  $('.land_kley_product-popup').on('click', function (event) {
    if (event.target === this) {
      this.close();
    }
  });
});
