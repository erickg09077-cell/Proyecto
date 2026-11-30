/**
 * SUKITO Tecnologic — SAT Machala SUKITO
 * Lógica global: menú responsive, animaciones de scroll,
 * fallback de imágenes pendientes y visor ampliado (lightbox).
 */

document.addEventListener('DOMContentLoaded', () => {
  iniciarMenuMovil();
  iniciarFallbackImagenes();
  iniciarAnimacionesScroll();
  iniciarLightbox();
});

/* 1. Menú hamburguesa para dispositivos móviles */
function iniciarMenuMovil() {
  const toggleBtn = document.querySelector('.nav-toggle');
  const navMenu = document.querySelector('.nav-menu');
  if (!toggleBtn || !navMenu) return;

  toggleBtn.addEventListener('click', () => {
    const abierto = navMenu.classList.toggle('is-open');
    toggleBtn.setAttribute('aria-expanded', String(abierto));
  });

  navMenu.querySelectorAll('a').forEach((enlace) => {
    enlace.addEventListener('click', () => {
      navMenu.classList.remove('is-open');
      toggleBtn.setAttribute('aria-expanded', 'false');
    });
  });
}

/* 2. Recuadro gris con nombre del archivo cuando una imagen aún no existe */
function iniciarFallbackImagenes() {
  const imagenes = document.querySelectorAll('img');

  const reemplazarPorPlaceholder = (img) => {
    if (img.dataset.placeholderAplicado === 'true') return;
    img.dataset.placeholderAplicado = 'true';

    const ruta = img.getAttribute('src') || 'imagen-pendiente';
    const placeholder = document.createElement('div');
    placeholder.className = 'img-placeholder';

    if (img.classList.contains('brand-logo') || img.classList.contains('footer-logo-img')) {
      placeholder.classList.add('is-compact');
      placeholder.title = `Imagen pendiente: ${ruta}`;
      placeholder.textContent = 'logo.png';
    } else if (img.classList.contains('hero-logo')) {
      placeholder.classList.add('is-logo-hero');
      placeholder.title = `Imagen pendiente: ${ruta}`;
      placeholder.textContent = 'logo.png';
    } else if (img.classList.contains('team-photo')) {
      placeholder.classList.add('is-avatar');
      placeholder.innerHTML = `<span class="img-placeholder-label">Imagen pendiente</span><span class="img-placeholder-name">${ruta}</span>`;
    } else if (img.classList.contains('qr-img')) {
      placeholder.classList.add('is-qr');
      placeholder.innerHTML = `<span class="img-placeholder-label">QR pendiente</span><span class="img-placeholder-name">${ruta}</span>`;
    } else {
      placeholder.innerHTML = `<span class="img-placeholder-label">Imagen pendiente</span><span class="img-placeholder-name">${ruta}</span>`;
    }

    img.replaceWith(placeholder);
  };

  imagenes.forEach((img) => {
    img.addEventListener('error', () => reemplazarPorPlaceholder(img));
    if (img.complete && img.naturalWidth === 0) {
      reemplazarPorPlaceholder(img);
    }
  });
}

/* 3. Animación de aparición al hacer scroll */
function iniciarAnimacionesScroll() {
  const elementos = document.querySelectorAll('.reveal');
  if (!elementos.length) return;

  if (!('IntersectionObserver' in window)) {
    elementos.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entradas) => {
      entradas.forEach((entrada) => {
        if (entrada.isIntersecting) {
          entrada.target.classList.add('is-visible');
          observer.unobserve(entrada.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  elementos.forEach((el) => observer.observe(el));
}

/* 4. Lightbox para imágenes con clase .zoomable (galería y proceso) */
function iniciarLightbox() {
  const modal = document.getElementById('lightbox-modal');
  if (!modal) return;

  const modalImg = modal.querySelector('.lightbox-img');
  const modalCaption = modal.querySelector('.lightbox-caption');
  const closeBtn = modal.querySelector('.lightbox-close');

  document.addEventListener('click', (e) => {
    const img = e.target.closest('img.zoomable');
    if (!img) return;
    modalImg.src = img.src;
    modalImg.alt = img.alt;
    modalCaption.textContent = img.alt || img.getAttribute('src');
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
  });

  const cerrar = () => {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    modalImg.src = '';
  };

  if (closeBtn) closeBtn.addEventListener('click', cerrar);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) cerrar();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('is-open')) cerrar();
  });
}