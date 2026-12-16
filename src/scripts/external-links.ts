const getInternalOrigins = (): Set<string> => {
  const origins = new Set<string>([window.location.origin]);
  const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');

  if (canonical) {
    try {
      origins.add(new URL(canonical.href).origin);
    } catch {}
  }

  return origins;
};

const applyExternalLinkBehavior = (): void => {
  if (document.body?.classList.contains('admin-page')) return;

  const internalOrigins = getInternalOrigins();

  for (const anchor of document.querySelectorAll('a[href]')) {
    if (!(anchor instanceof HTMLAnchorElement)) continue;
    if (anchor.hasAttribute('download')) continue;

    const href = anchor.getAttribute('href');
    if (!href || href.startsWith('#')) continue;

    let url: URL;
    try {
      url = new URL(href, window.location.href);
    } catch {
      continue;
    }

    if (url.protocol !== 'http:' && url.protocol !== 'https:') continue;
    if (internalOrigins.has(url.origin)) continue;

    const target = anchor.getAttribute('target');
    if (target && target !== '_blank') continue;
    if (!target) anchor.setAttribute('target', '_blank');

    const rel = new Set((anchor.getAttribute('rel') ?? '').split(/\s+/).filter(Boolean));
    rel.add('noopener');
    rel.add('noreferrer');
    anchor.setAttribute('rel', [...rel].join(' '));
  }
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', applyExternalLinkBehavior, { once: true });
} else {
  applyExternalLinkBehavior();
}
