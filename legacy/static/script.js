const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.site-nav');

menuButton?.addEventListener('click', () => {
  const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!isOpen));
  navigation?.classList.toggle('is-open', !isOpen);
});

navigation?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    menuButton?.setAttribute('aria-expanded', 'false');
    navigation.classList.remove('is-open');
  });
});

const year = document.querySelector('#current-year');
if (year) year.textContent = String(new Date().getFullYear());

const lightbox = document.querySelector('#lightbox');
const lightboxImage = document.querySelector('#lightbox-image');
const lightboxTitle = document.querySelector('#lightbox-title');
const lightboxCaption = document.querySelector('#lightbox-caption');
const lightboxClose = document.querySelector('.lightbox-close');
const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

document.querySelectorAll('.gallery-zoom').forEach((button) => {
  button.addEventListener('click', () => {
    if (!lightbox || !lightboxImage || !lightboxTitle || !lightboxCaption) return;

    const image = button.dataset.image;
    if (!image) return;

    lightboxImage.src = image;
    lightboxImage.alt = button.dataset.title || 'Captura ampliada de DermoApp';
    lightboxTitle.textContent = button.dataset.title || 'Captura de DermoApp';
    lightboxCaption.textContent = button.dataset.caption || '';
    lightbox.showModal();
  });
});

lightboxClose?.addEventListener('click', () => lightbox?.close());

lightbox?.addEventListener('click', (event) => {
  if (event.target === lightbox) lightbox.close();
});

lightbox?.addEventListener('close', () => {
  if (lightboxImage) lightboxImage.removeAttribute('src');
});

function applyPublicContent(content) {
  Object.entries(content || {}).forEach(([key, value]) => {
    if (typeof value !== 'string') return;
    document.querySelectorAll(`[data-cms-text="${CSS.escape(key)}"]`).forEach((element) => {
      element.textContent = value;
    });
    document.querySelectorAll(`[data-cms-image="${CSS.escape(key)}"]`).forEach((element) => {
      const path = `/${value.replace(/^\/+/, '')}`;
      if (element instanceof HTMLImageElement) element.src = path;
      if (element instanceof HTMLButtonElement) element.dataset.image = path;
      if (element instanceof HTMLLinkElement) element.href = path;
    });
    document.querySelectorAll(`[data-cms-meta="${CSS.escape(key)}"]`).forEach((element) => {
      if (element instanceof HTMLMetaElement) element.content = value;
    });
    document.querySelectorAll(`[data-cms-title="${CSS.escape(key)}"]`).forEach((element) => {
      element.dataset.title = value;
    });
    document.querySelectorAll(`[data-cms-caption="${CSS.escape(key)}"]`).forEach((element) => {
      element.dataset.caption = value;
    });
  });
}

function renderDemoVideo(videoUrl) {
  if (!videoUrl) return;
  const slot = document.querySelector('#demo-video');
  if (!slot) return;

  let parsed;
  try { parsed = new URL(videoUrl); } catch { return; }
  if (parsed.protocol !== 'https:') return;

  let embedUrl = '';
  if (['youtube.com', 'www.youtube.com', 'm.youtube.com'].includes(parsed.hostname)) {
    const videoId = parsed.searchParams.get('v') || parsed.pathname.match(/^\/(?:embed|shorts)\/([\w-]+)/)?.[1];
    if (videoId && /^[\w-]{6,20}$/.test(videoId)) embedUrl = `https://www.youtube-nocookie.com/embed/${videoId}`;
  } else if (parsed.hostname === 'youtu.be') {
    const videoId = parsed.pathname.replace(/^\//, '').split('/')[0];
    if (/^[\w-]{6,20}$/.test(videoId)) embedUrl = `https://www.youtube-nocookie.com/embed/${videoId}`;
  } else if (/\.mp4$/i.test(parsed.pathname)) {
    const video = document.createElement('video');
    video.controls = true;
    video.preload = 'metadata';
    video.src = parsed.href;
    slot.replaceChildren(video);
    slot.classList.add('video-slot-playing');
    return;
  }
  if (!embedUrl) return;

  const iframe = document.createElement('iframe');
  iframe.src = embedUrl;
  iframe.title = 'Video de demostración de DermoApp';
  iframe.loading = 'lazy';
  iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
  iframe.allowFullscreen = true;
  iframe.referrerPolicy = 'strict-origin-when-cross-origin';
  slot.replaceChildren(iframe);
  slot.classList.add('video-slot-playing');
}

fetch('/api/content.php?mode=public', { cache: 'no-store' })
  .then((response) => response.ok ? response.json() : null)
  .then((data) => {
    if (!data?.content) return;
    applyPublicContent(data.content);
    renderDemoVideo(data.content['demo.video']);
  })
  .catch(() => {
    // La portada conserva sus valores iniciales cuando se abre como archivo estático.
  });

const galleryCarousel = document.querySelector('#gallery-carousel');
const carouselButtons = document.querySelectorAll('[data-carousel-direction]');

if (galleryCarousel && carouselButtons.length) {
  const updateCarouselControls = () => {
    const maxScroll = galleryCarousel.scrollWidth - galleryCarousel.clientWidth;
    carouselButtons.forEach((button) => {
      const direction = Number(button.dataset.carouselDirection);
      button.disabled = direction < 0
        ? galleryCarousel.scrollLeft <= 2
        : galleryCarousel.scrollLeft >= maxScroll - 2;
    });
  };

  carouselButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const firstCard = galleryCarousel.querySelector('.gallery-preview');
      if (!firstCard) return;
      const gap = Number.parseFloat(getComputedStyle(galleryCarousel).gap) || 0;
      const distance = firstCard.getBoundingClientRect().width + gap;
      galleryCarousel.scrollBy({
        left: Number(button.dataset.carouselDirection) * distance,
        behavior: reduceMotion ? 'auto' : 'smooth',
      });
    });
  });

  galleryCarousel.addEventListener('scroll', updateCarouselControls, { passive: true });
  window.addEventListener('resize', updateCarouselControls);
  updateCarouselControls();
}

const revealItems = document.querySelectorAll('[data-reveal]');

if (revealItems.length && 'IntersectionObserver' in window && !reduceMotion) {
  document.documentElement.classList.add('motion-ready');
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -36px 0px' });

  const revealMissedItems = () => {
    const revealLimit = window.innerHeight + 160;
    revealItems.forEach((item) => {
      if (item.classList.contains('is-visible')) return;
      if (item.getBoundingClientRect().top < revealLimit) {
        item.classList.add('is-visible');
        revealObserver.unobserve(item);
      }
    });
  };

  revealItems.forEach((item, index) => {
    item.style.setProperty('--reveal-delay', `${(index % 4) * 70}ms`);
    revealObserver.observe(item);
  });

  window.addEventListener('scroll', revealMissedItems, { passive: true });
  window.addEventListener('resize', revealMissedItems);
  requestAnimationFrame(revealMissedItems);
}
