/* ── APVS Brasil — apvs-brasil.js ── */

document.addEventListener('DOMContentLoaded', () => {

  // ── 1. HEADER: adiciona classe ao rolar ──
  const header = document.getElementById('header');

  const onScroll = () => {
    if (window.scrollY > 40) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // estado inicial


  // ── 2. REVEAL: anima elementos ao entrar na viewport ──
  const revealEls = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry, i) => {
          if (entry.isIntersecting) {
            // pequeno delay escalonado por índice dentro do grupo pai
            const siblings = Array.from(entry.target.parentElement.querySelectorAll('.reveal'));
            const index = siblings.indexOf(entry.target);
            setTimeout(() => {
              entry.target.classList.add('visible');
            }, index * 100);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );

    revealEls.forEach(el => observer.observe(el));
  } else {
    // fallback: mostra tudo sem animação
    revealEls.forEach(el => el.classList.add('visible'));
  }


  // ── 3. SMOOTH SCROLL para âncoras internas ──
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const headerHeight = header.offsetHeight;
        const top = target.getBoundingClientRect().top + window.scrollY - headerHeight - 12;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });


  // ── 4. UTM: preserva parâmetros de campanha nos links do WhatsApp ──
  const params = new URLSearchParams(window.location.search);
  const utmKeys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'];
  const hasUtm = utmKeys.some(k => params.has(k));

  if (hasUtm) {
    const waLinks = document.querySelectorAll('a[href*="wa.me"]');
    waLinks.forEach(link => {
      const url = new URL(link.href);
      utmKeys.forEach(k => {
        if (params.has(k)) url.searchParams.set(k, params.get(k));
      });
      link.href = url.toString();
    });
  }


  // ── 5. TRACKING: registra cliques nos botões de WhatsApp ──
  document.querySelectorAll('a[href*="wa.me"]').forEach(btn => {
    btn.addEventListener('click', () => {
      // Google Analytics 4
      if (typeof gtag === 'function') {
        gtag('event', 'whatsapp_click', {
          event_category: 'CTA',
          event_label: btn.textContent.trim() || 'WhatsApp',
        });
      }
      // Meta Pixel
      if (typeof fbq === 'function') {
        fbq('track', 'Contact');
      }
    });
  });

});
