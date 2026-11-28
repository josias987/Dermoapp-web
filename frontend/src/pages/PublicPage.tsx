import { useCallback, useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import { useLocation } from 'react-router-dom';
import landingTemplate from '../templates/landing.html?raw';
import galleryTemplate from '../templates/gallery.html?raw';

type Content = Record<string, string>;
type LightboxImage = { src: string; title: string; caption: string } | null;

function publicImagePath(path: string): string {
  return path.startsWith('/') ? path : `/${path.replace(/^\/+/, '')}`;
}

function renderVideo(slot: Element | null, path: string): void {
  if (!slot || !/^\/api\/uploads\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(mp4|webm)$/i.test(path)) return;
  const video = document.createElement('video');
  video.controls = true;
  video.preload = 'metadata';
  video.playsInline = true;
  video.src = path;
  slot.replaceChildren(video);
  slot.classList.add('video-slot-playing');
}

function prepareTemplate(template: string, content: Content): string {
  const page = new DOMParser().parseFromString(template, 'text/html');
  page.querySelector('#lightbox')?.remove();

  page.querySelectorAll<HTMLElement>('[data-cms-text]').forEach((element) => {
    const key = element.dataset.cmsText;
    if (key && Object.hasOwn(content, key)) element.textContent = content[key];
  });
  page.querySelectorAll<HTMLElement>('[data-cms-image]').forEach((element) => {
    const key = element.dataset.cmsImage;
    const path = key ? content[key] : undefined;
    if (!path) return;
    const publicPath = publicImagePath(path);
    if (element instanceof HTMLImageElement) element.src = publicPath;
    if (element instanceof HTMLButtonElement) element.dataset.image = publicPath;
    if (element instanceof HTMLLinkElement) element.href = publicPath;
  });
  page.querySelectorAll<HTMLElement>('[data-cms-title]').forEach((element) => {
    const key = element.dataset.cmsTitle;
    if (key && content[key]) element.dataset.title = content[key];
  });
  page.querySelectorAll<HTMLElement>('[data-cms-caption]').forEach((element) => {
    const key = element.dataset.cmsCaption;
    if (key && content[key]) element.dataset.caption = content[key];
  });
  renderVideo(page.querySelector('#demo-video'), content['demo.video'] ?? '');
  return page.body.innerHTML;
}

export function PublicPage() {
  const location = useLocation();
  const isGallery = location.pathname.startsWith('/galeria');
  const template = isGallery ? galleryTemplate : landingTemplate;
  const [content, setContent] = useState<Content>({});
  const [lightbox, setLightbox] = useState<LightboxImage>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const markup = useMemo(() => prepareTemplate(template, content), [template, content]);

  useEffect(() => {
    document.body.classList.toggle('gallery-page', isGallery);
    document.title = isGallery ? 'Galería de pantallas | DermoApp' : 'DermoApp | Proyecto móvil';
    fetch('/api/content', { cache: 'no-store' })
      .then((response) => response.ok ? response.json() : null)
      .then((data) => { if (data?.content) setContent(data.content); })
      .catch(() => undefined);
    return () => document.body.classList.remove('gallery-page');
  }, [isGallery]);

  useEffect(() => {
    const revealItems = rootRef.current?.querySelectorAll<HTMLElement>('[data-reveal]');
    if (!revealItems?.length || !('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    document.documentElement.classList.add('motion-ready');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -36px 0px' });
    revealItems.forEach((item, index) => {
      item.style.setProperty('--reveal-delay', `${(index % 4) * 70}ms`);
      observer.observe(item);
    });
    return () => observer.disconnect();
  }, [markup]);

  useEffect(() => {
    const carousel = rootRef.current?.querySelector<HTMLElement>('#gallery-carousel');
    const buttons = rootRef.current?.querySelectorAll<HTMLButtonElement>('[data-carousel-direction]');
    if (!carousel || !buttons?.length) return;
    const update = () => {
      const end = carousel.scrollWidth - carousel.clientWidth;
      buttons.forEach((button) => {
        button.disabled = Number(button.dataset.carouselDirection) < 0 ? carousel.scrollLeft <= 2 : carousel.scrollLeft >= end - 2;
      });
    };
    carousel.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
    return () => {
      carousel.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [markup]);

  const handleClick = useCallback((event: MouseEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    const phone = target.closest<HTMLButtonElement>('[data-phone-flip]');
    if (phone) {
      const flipped = phone.classList.toggle('is-flipped');
      phone.setAttribute('aria-pressed', String(flipped));
      phone.setAttribute('aria-label', flipped
        ? 'Mostrar el catálogo desde la parte frontal del teléfono'
        : 'Girar el teléfono para mostrar el recorrido del catálogo');
      return;
    }
    const menu = target.closest<HTMLButtonElement>('.menu-toggle');
    if (menu) {
      const open = menu.getAttribute('aria-expanded') === 'true';
      menu.setAttribute('aria-expanded', String(!open));
      rootRef.current?.querySelector('#site-nav')?.classList.toggle('is-open', !open);
      return;
    }
    if (target.closest('.site-nav a')) {
      rootRef.current?.querySelector('.menu-toggle')?.setAttribute('aria-expanded', 'false');
      rootRef.current?.querySelector('#site-nav')?.classList.remove('is-open');
    }
    const zoomButton = target.closest<HTMLButtonElement>('.gallery-zoom');
    if (zoomButton) {
      const src = zoomButton.dataset.image;
      if (src) setLightbox({ src, title: zoomButton.dataset.title ?? 'Captura de DermoApp', caption: zoomButton.dataset.caption ?? '' });
      return;
    }
    const carouselButton = target.closest<HTMLButtonElement>('[data-carousel-direction]');
    if (carouselButton) {
      const carousel = rootRef.current?.querySelector<HTMLElement>('#gallery-carousel');
      const card = carousel?.querySelector<HTMLElement>('.gallery-preview');
      if (!carousel || !card) return;
      const gap = Number.parseFloat(getComputedStyle(carousel).gap) || 0;
      carousel.scrollBy({ left: Number(carouselButton.dataset.carouselDirection) * (card.offsetWidth + gap), behavior: 'smooth' });
    }
  }, []);

  return <>
    <div ref={rootRef} className="public-page-root" onClick={handleClick} dangerouslySetInnerHTML={{ __html: markup }} />
    {lightbox && <Lightbox image={lightbox} onClose={() => setLightbox(null)} />}
  </>;
}

function Lightbox({ image, onClose }: { image: NonNullable<LightboxImage>; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => { if (dialog?.open) dialog.close(); };
  }, []);
  return <dialog ref={dialogRef} className="lightbox" aria-labelledby="lightbox-title" aria-describedby="lightbox-caption" onClose={onClose} onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <div className="lightbox-inner">
      <button className="lightbox-close" type="button" aria-label="Cerrar imagen ampliada" onClick={onClose}>Cerrar <span aria-hidden="true">×</span></button>
      <img className="lightbox-image" src={image.src} alt={image.title} />
      <div className="lightbox-copy"><h2 id="lightbox-title">{image.title}</h2><p id="lightbox-caption">{image.caption}</p></div>
    </div>
  </dialog>;
}
