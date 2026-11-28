import { useCallback, useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import { useLocation } from 'react-router-dom';
import landingTemplate from '../templates/landing.html?raw';
import galleryTemplate from '../templates/gallery.html?raw';
import { mergeSiteContent, siteContentDefaults } from '../content/siteContent';
import { readSiteContent } from '../lib/supabase';
import { resolvePublicAsset, sitePath } from '../lib/sitePaths';

type Content = Record<string, string>;
type LightboxImage = { src: string; title: string; caption: string } | null;

function renderVideo(slot: Element | null, path: string): void {
  if (!slot || !path) return;
  const videoUrl = resolvePublicAsset(path);
  let extension = '';
  try { extension = new URL(videoUrl, window.location.origin).pathname.split('.').at(-1)?.toLowerCase() ?? ''; } catch { return; }
  if (!['mp4', 'webm'].includes(extension)) return;
  const video = document.createElement('video');
  video.controls = true;
  video.preload = 'metadata';
  video.playsInline = true;
  video.src = videoUrl;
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
    const publicPath = resolvePublicAsset(path);
    if (element instanceof HTMLImageElement) element.src = publicPath;
    if (element instanceof HTMLButtonElement) element.dataset.image = publicPath;
    if (element instanceof HTMLLinkElement) element.href = publicPath;
  });
  page.querySelectorAll<HTMLElement>('[data-image]').forEach((element) => {
    const path = element.dataset.image;
    if (path) element.dataset.image = resolvePublicAsset(path);
  });
  page.querySelectorAll<HTMLElement>('[href], [src], [poster]').forEach((element) => {
    for (const attribute of ['href', 'src', 'poster']) {
      const value = element.getAttribute(attribute);
      if (!value || !value.startsWith('/') || value.startsWith('//')) continue;
      element.setAttribute(attribute, sitePath(value));
    }
  });
  page.querySelectorAll<HTMLElement>('[data-cms-title]').forEach((element) => {
    const key = element.dataset.cmsTitle;
    if (key && content[key]) element.dataset.title = content[key];
  });
  page.querySelectorAll<HTMLElement>('[data-cms-caption]').forEach((element) => {
    const key = element.dataset.cmsCaption;
    if (key && content[key]) element.dataset.caption = content[key];
  });
  // Conserva el video anterior como recorrido de usuario hasta que se carguen los dos nuevos.
  renderVideo(page.querySelector('#demo-video-user'), content['demo.video.user'] || content['demo.video'] || '');
  renderVideo(page.querySelector('#demo-video-admin'), content['demo.video.admin'] ?? '');
  return page.body.innerHTML;
}

export function PublicPage() {
  const location = useLocation();
  const isGallery = location.pathname.startsWith('/galeria');
  const template = isGallery ? galleryTemplate : landingTemplate;
  const [content, setContent] = useState<Content>(siteContentDefaults);
  const [lightbox, setLightbox] = useState<LightboxImage>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const markup = useMemo(() => prepareTemplate(template, content), [template, content]);

  useEffect(() => {
    document.body.classList.toggle('gallery-page', isGallery);
    void readSiteContent()
      .then((saved) => setContent((current) => ({ ...current, ...mergeSiteContent(saved) })))
      .catch(() => undefined);
    return () => document.body.classList.remove('gallery-page');
  }, [isGallery]);

  useEffect(() => {
    document.title = isGallery ? content['meta.gallery.title'] : content['meta.home.title'];
    const description = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (!isGallery && description && content['meta.home.description']) description.content = content['meta.home.description'];
  }, [content, isGallery]);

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
