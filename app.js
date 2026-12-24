/* ==========================================================================
   west /tech — Interactive Engine, Notifications, Checkout & Admin CMS
   Official Blog & Vault of Dionywest Tech
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEY = 'westtech_state_v1';
  const ADMIN_EMAIL = 'admin@westtech.ao';
  const ADMIN_PASS = 'dionywest2026';

  const IMAGE_OPTIONS = [
    { label: 'Workstation IA (Hero)', value: 'assets/hero-ai.jpg' },
    { label: 'Setup Programador Minimalista', value: 'assets/coding-studio.jpg' },
    { label: 'Chip / Wafer de Silício', value: 'assets/microchip-wafer.jpg' },
    { label: 'Smartphone Titânio Review', value: 'assets/smartphone-review.jpg' },
    { label: 'Estúdio YouTube Dionywest', value: 'assets/youtube-studio.jpg' },
    { label: 'Pack Tecnológico Premium', value: 'assets/premium-toolkit.jpg' }
  ];

  const PAYMENT_METHODS = [
    { id: 'multicaixa', name: 'Multicaixa Express', desc: 'Angola • Telemóvel / Ref.' },
    { id: 'card', name: 'Visa / Mastercard', desc: 'Crédito ou Débito' },
    { id: 'paypal', name: 'PayPal', desc: 'Pagamento internacional' },
    { id: 'pix', name: 'Pix', desc: 'Brasil • Instantâneo' },
    { id: 'apple_google', name: 'Apple / Google Pay', desc: 'Carteira digital rápida' }
  ];

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          settings: { ...clone(WESTTECH_DEFAULTS.settings), ...(parsed.settings || {}) },
          articles: Array.isArray(parsed.articles) ? parsed.articles : clone(WESTTECH_DEFAULTS.articles),
          downloads: Array.isArray(parsed.downloads) ? parsed.downloads : clone(WESTTECH_DEFAULTS.downloads),
          videos: Array.isArray(parsed.videos) ? parsed.videos : clone(WESTTECH_DEFAULTS.videos),
          upcoming: Array.isArray(parsed.upcoming) ? parsed.upcoming : clone(WESTTECH_DEFAULTS.upcoming),
          notifications: Array.isArray(parsed.notifications) ? parsed.notifications : clone(WESTTECH_DEFAULTS.notifications),
          likedIds: Array.isArray(parsed.likedIds) ? parsed.likedIds : [],
          bookmarkedIds: Array.isArray(parsed.bookmarkedIds) ? parsed.bookmarkedIds : [],
          purchasedIds: Array.isArray(parsed.purchasedIds) ? parsed.purchasedIds : [],
          reminderIds: Array.isArray(parsed.reminderIds) ? parsed.reminderIds : [],
          orders: Array.isArray(parsed.orders) ? parsed.orders : [],
          theme: parsed.theme === 'light' ? 'light' : 'dark',
          currency: ['AOA', 'USD', 'BRL'].includes(parsed.currency) ? parsed.currency : 'AOA',
          pushSubscribed: Boolean(parsed.pushSubscribed),
          isAdmin: Boolean(parsed.isAdmin)
        };
      }
    } catch (err) {
      console.warn('Falha ao ler estado local:', err);
    }

    return {
      ...clone(WESTTECH_DEFAULTS),
      likedIds: [],
      bookmarkedIds: [],
      purchasedIds: [],
      reminderIds: [],
      orders: [],
      theme: 'dark',
      currency: 'AOA',
      pushSubscribed: false,
      isAdmin: false
    };
  }

  let state = loadState();
  let currentView = 'home';
  let articleCategory = 'Todos';
  let articleSearch = '';
  let freeCategory = 'Todos';
  let premiumFilter = 'all';
  let activeAdminTab = 'overview';
  let editingArticleId = null;
  let editingDownloadId = null;
  let selectedPaymentMethod = 'multicaixa';

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.warn('Falha ao gravar estado local:', err);
    }
  }

  /* ------------------------------------------------------------------------
     Toast & Confetti Feedback
     ------------------------------------------------------------------------ */
  function showToast(message, variant = '') {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = `toast ${variant ? 'toast--' + variant : ''}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      setTimeout(() => toast.remove(), 260);
    }, 3400);
  }

  function launchConfetti() {
    const canvas = document.getElementById('confettiCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const colors = ['#E6392E', '#14B8A6', '#D99B26', '#F4F4EF', '#22C55E'];
    const pieces = Array.from({ length: 65 }, () => ({
      x: canvas.width * 0.5 + (Math.random() - 0.5) * 260,
      y: canvas.height * 0.42,
      vx: (Math.random() - 0.5) * 11,
      vy: -Math.random() * 11 - 4,
      size: Math.random() * 7 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      rotation: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.25
    }));

    let frame = 0;
    function tick() {
      frame++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pieces.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.34;
        p.rotation += p.vRot;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = Math.max(0, 1 - frame / 95);
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
        ctx.restore();
      });
      if (frame < 95) {
        requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
    requestAnimationFrame(tick);
  }

  /* ------------------------------------------------------------------------
     Formatting Helpers
     ------------------------------------------------------------------------ */
  function formatNumberCompact(num) {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(num >= 100000 ? 0 : 1) + 'K';
    return String(num);
  }

  function formatDatePt(iso) {
    try {
      const [y, m, d] = iso.split('-').map(Number);
      const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
      return `${d} ${months[(m - 1) || 0]} ${y}`;
    } catch {
      return iso;
    }
  }

  function formatPrice(item) {
    if (!item.isPremium || item.priceUsd <= 0) return 'Grátis';
    if (state.currency === 'USD') return `$${item.priceUsd}`;
    if (state.currency === 'BRL') return `R$ ${item.priceBrl || Math.round(item.priceUsd * 5.6)}`;
    return `${(item.priceAoa || item.priceUsd * 900).toLocaleString('pt-PT')} Kz`;
  }

  /* ------------------------------------------------------------------------
     Theme & Navigation
     ------------------------------------------------------------------------ */
  function applyTheme(theme) {
    state.theme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    const sun = document.getElementById('themeIconSun');
    const moon = document.getElementById('themeIconMoon');
    if (sun && moon) {
      sun.style.display = theme === 'dark' ? 'block' : 'none';
      moon.style.display = theme === 'light' ? 'block' : 'none';
    }
    saveState();
  }

  function switchView(viewName) {
    const valid = ['home', 'articles', 'downloads', 'premium', 'channel'];
    if (!valid.includes(viewName)) viewName = 'home';
    currentView = viewName;

    document.querySelectorAll('.view-section').forEach(sec => {
      sec.classList.toggle('active', sec.id === `view-${viewName}`);
    });
    document.querySelectorAll('[data-nav]').forEach(btn => {
      if (btn.classList.contains('nav-link')) {
        btn.classList.toggle('active', btn.dataset.nav === viewName);
      }
    });

    // Close mobile nav if open
    document.getElementById('mobileNav')?.classList.remove('open');
    document.getElementById('notifDropdown')?.classList.remove('open');

    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(observeReveals, 80);
  }

  /* ------------------------------------------------------------------------
     Scroll Reveal & Count-Up Animations
     ------------------------------------------------------------------------ */
  let revealObserver;
  function observeReveals() {
    if (!revealObserver) {
      revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.02, rootMargin: '120px 0px' });
    }
    const activeSec = document.querySelector('.view-section.active');
    document.querySelectorAll('.reveal:not(.is-visible)').forEach(el => {
      if (activeSec && activeSec.contains(el) && el.getBoundingClientRect().top < window.innerHeight + 160) {
        el.classList.add('is-visible');
      } else {
        revealObserver.observe(el);
      }
    });
  }

  function animateCounters() {
    const totalDownloads = state.downloads.reduce((acc, d) => acc + (d.downloadsCount || 0), 0);
    const subsEl = document.getElementById('statSubs');
    const readersEl = document.getElementById('statReaders');
    const dlEl = document.getElementById('statDownloads');

    if (subsEl) subsEl.dataset.count = state.settings.subscribersCount || 148500;
    if (readersEl) readersEl.dataset.count = state.settings.monthlyReaders || 312400;
    if (dlEl) dlEl.dataset.count = totalDownloads;

    [subsEl, readersEl, dlEl].forEach(el => {
      if (!el) return;
      const target = Number(el.dataset.count || 0);
      const start = performance.now();
      const duration = 900;
      function step(now) {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = formatNumberCompact(Math.round(target * eased)) + '+';
        if (progress < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }

  /* ------------------------------------------------------------------------
     Site Settings & Marquee Rendering
     ------------------------------------------------------------------------ */
  function renderSettings() {
    const s = state.settings;
    document.getElementById('announcementTag').textContent = s.announcementTag || 'NOVIDADE';
    document.getElementById('announcementText').textContent = s.announcementText;
    document.getElementById('heroKicker').textContent = s.heroKicker;
    document.getElementById('heroTitle').textContent = s.heroTitle;
    document.getElementById('heroSubtitle').textContent = s.heroSubtitle;
    document.getElementById('homeChannelHandle').textContent = `${s.channelHandle} • YOUTUBE OFICIAL`;

    ['homeSubscribeLink', 'channelHeaderLink', 'footerChannelLink'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.href = s.channelUrl;
    });

    const adminBtn = document.getElementById('adminOpenBtn');
    const adminLbl = document.getElementById('adminBtnLabel');
    if (adminBtn && adminLbl) {
      adminBtn.classList.toggle('logged-in', state.isAdmin);
      adminLbl.textContent = state.isAdmin ? 'Painel CMS' : 'Admin';
    }

    const pushActive = state.pushSubscribed || (typeof Notification !== 'undefined' && Notification.permission === 'granted');
    const badge = document.getElementById('notifyStatusBadge');
    const stripBtn = document.getElementById('stripNotifyBtn');
    const dropdownBtn = document.getElementById('pushDropdownBtnText');
    if (badge) badge.style.display = pushActive ? 'inline-flex' : 'none';
    if (stripBtn) stripBtn.textContent = pushActive ? 'Testar Alerta Agora' : 'Ativar Notificações';
    if (dropdownBtn) dropdownBtn.textContent = pushActive ? 'Alertas ativados — Enviar teste' : 'Ativar alertas no navegador';
  }

  function renderMarquee() {
    const items = [
      'west /tech × Dionywest Tech',
      'Inteligência Artificial Prática',
      'Downloads Gratuitos Sem Login',
      'Aba Premium • Multicaixa Express • PayPal • Pix',
      'Reviews de Hardware Sem Filtros',
      'Ativa as Notificações para Estreias',
      'Código Aberto & Tutoriais Passo a Passo'
    ];
    const html = [...items, ...items].map(text => `
      <span class="marquee-item"><span class="marquee-sep"></span>${escapeHtml(text)}</span>
    `).join('');
    document.getElementById('marqueeTrack').innerHTML = html;
  }

  /* ------------------------------------------------------------------------
     Articles Rendering & Actions
     ------------------------------------------------------------------------ */
  function buildArticleCard(art, index) {
    const liked = state.likedIds.includes(art.id);
    const saved = state.bookmarkedIds.includes(art.id);
    const delay = index % 3 === 1 ? 'reveal-delay-1' : index % 3 === 2 ? 'reveal-delay-2' : '';

    return `
      <article class="article-card reveal ${delay}" data-open-article="${escapeHtml(art.id)}">
        <div class="article-card__media">
          <img src="${escapeHtml(art.image)}" alt="${escapeHtml(art.title)}" loading="lazy">
          <span class="article-card__cat">${escapeHtml(art.category)}</span>
        </div>
        <div class="article-card__body">
          <div class="article-card__meta">
            <span>${formatDatePt(art.date)}</span>
            <span>•</span>
            <span>${escapeHtml(art.readTime)}</span>
          </div>
          <h3 class="article-card__title">${escapeHtml(art.title)}</h3>
          <p class="article-card__excerpt">${escapeHtml(art.excerpt)}</p>
          <div class="article-card__footer">
            <span>${formatNumberCompact(art.views || 0)} leituras</span>
            <div class="article-card__stats">
              <button class="stat-pill-btn ${liked ? 'active' : ''}" data-like-article="${escapeHtml(art.id)}" aria-label="Gostar deste artigo">
                ♥ ${art.likes || 0}
              </button>
              <button class="stat-pill-btn ${saved ? 'bookmarked' : ''}" data-save-article="${escapeHtml(art.id)}" aria-label="Guardar artigo">
                ${saved ? '★' : '☆'}
              </button>
            </div>
          </div>
        </div>
      </article>
    `;
  }

  function renderHeroFeatured() {
    const featured = state.articles.find(a => a.featured) || state.articles[0];
    const container = document.getElementById('heroFeaturedCard');
    if (!featured || !container) return;

    container.dataset.openArticle = featured.id;
    container.innerHTML = `
      <div class="hero-visual__img-wrap">
        <img class="hero-visual__img" src="${escapeHtml(featured.image)}" alt="${escapeHtml(featured.title)}">
        <div class="hero-visual__scrim"></div>
      </div>
      <div class="hero-visual__overlay">
        <div class="hero-visual__meta">
          <span class="hero-visual__tag">DESTAQUE</span>
          <span>${escapeHtml(featured.category)}</span>
          <span>• ${escapeHtml(featured.readTime)}</span>
        </div>
        <div class="hero-visual__title">${escapeHtml(featured.title)}</div>
        <span class="hero-visual__cta">
          Ler análise completa
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
        </span>
      </div>
    `;
  }

  function renderHomeArticles() {
    const grid = document.getElementById('homeArticlesGrid');
    if (!grid) return;
    const list = state.articles.slice(0, 6);
    grid.innerHTML = list.map((art, i) => buildArticleCard(art, i)).join('');
  }

  function renderArticleFilters() {
    const container = document.getElementById('articleCategoryTabs');
    if (!container) return;
    const cats = ['Todos', 'Guardados', ...new Set(state.articles.map(a => a.category))];
    container.innerHTML = cats.map(cat => `
      <button class="tab-btn ${articleCategory === cat ? 'active' : ''}" data-art-cat="${escapeHtml(cat)}">${escapeHtml(cat)}</button>
    `).join('');
  }

  function renderAllArticles() {
    const grid = document.getElementById('allArticlesGrid');
    if (!grid) return;
    const q = articleSearch.trim().toLowerCase();
    const filtered = state.articles.filter(art => {
      const catMatch =
        articleCategory === 'Todos' ||
        (articleCategory === 'Guardados' ? state.bookmarkedIds.includes(art.id) : art.category === articleCategory);
      const textMatch = !q ||
        art.title.toLowerCase().includes(q) ||
        art.excerpt.toLowerCase().includes(q) ||
        art.category.toLowerCase().includes(q);
      return catMatch && textMatch;
    });

    if (!filtered.length) {
      grid.innerHTML = `<div class="empty-state"><strong>Nenhum artigo encontrado.</strong><br>Tenta pesquisar outro termo ou escolher outra categoria.</div>`;
      return;
    }

    grid.innerHTML = filtered.map((art, i) => buildArticleCard(art, i)).join('');
    observeReveals();
  }

  function openArticleModal(articleId) {
    const art = state.articles.find(a => a.id === articleId);
    if (!art) return;
    art.views = (art.views || 0) + 1;
    saveState();

    const liked = state.likedIds.includes(art.id);
    const saved = state.bookmarkedIds.includes(art.id);
    const linkedDl = art.linkedDownloadId ? state.downloads.find(d => d.id === art.linkedDownloadId) : null;

    document.getElementById('articleModalHeading').textContent = art.category;
    document.getElementById('articleModalBody').innerHTML = `
      <img class="reader-cover" src="${escapeHtml(art.image)}" alt="${escapeHtml(art.title)}">
      <div class="reader-meta">
        <span>Por <strong>${escapeHtml(art.author)}</strong></span>
        <span>•</span>
        <span>${formatDatePt(art.date)}</span>
        <span>•</span>
        <span>${escapeHtml(art.readTime)} de leitura</span>
        <span>•</span>
        <span>${formatNumberCompact(art.views)} visualizações</span>
      </div>
      <h2 class="reader-title">${escapeHtml(art.title)}</h2>
      <div class="reader-prose">${art.content}</div>

      ${linkedDl ? `
        <div style="margin-top: 24px; padding: 18px; border-radius: var(--radius-md); background: var(--bg-elevated); border: 1px solid var(--border-strong); display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 14px;">
          <div>
            <span class="resource-card__type ${linkedDl.isPremium ? 'type-premium' : 'type-free'}">${linkedDl.isPremium ? 'RECURSO PREMIUM' : 'DOWNLOAD GRATUITO'}</span>
            <div style="font-weight: 700; font-size: 1rem; margin-top: 6px;">${escapeHtml(linkedDl.title)}</div>
            <div style="font-size: 0.82rem; color: var(--text-muted);">${escapeHtml(linkedDl.format)} • ${escapeHtml(linkedDl.size)}</div>
          </div>
          <button class="btn ${linkedDl.isPremium && !state.purchasedIds.includes(linkedDl.id) ? 'btn-gold' : 'btn-teal'} btn-sm" data-download-action="${escapeHtml(linkedDl.id)}">
            ${linkedDl.isPremium && !state.purchasedIds.includes(linkedDl.id) ? `Desbloquear (${formatPrice(linkedDl)})` : 'Baixar Agora ↓'}
          </button>
        </div>
      ` : ''}

      <div class="reader-actions-bar">
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button class="btn btn-secondary btn-sm ${liked ? 'active' : ''}" id="modalLikeBtn" data-like-article="${escapeHtml(art.id)}">
            ${liked ? '♥ Gostei' : '♡ Gostar'} (${art.likes || 0})
          </button>
          <button class="btn btn-secondary btn-sm" data-save-article="${escapeHtml(art.id)}">
            ${saved ? '★ Guardado' : '☆ Guardar'}
          </button>
          <button class="btn btn-secondary btn-sm" id="modalShareBtn">Partilhar link</button>
        </div>
        <a href="${escapeHtml(art.youtubeUrl || state.settings.channelUrl)}" target="_blank" rel="noopener" class="btn btn-primary btn-sm">
          Ver no Dionywest Tech ↗
        </a>
      </div>
    `;

    document.getElementById('modalShareBtn')?.addEventListener('click', () => {
      const url = `${window.location.href.split('#')[0]}#${art.id}`;
      navigator.clipboard?.writeText(url).catch(() => {});
      showToast('Link do artigo copiado para partilhar!', 'success');
    });

    openModal('articleModal');
    renderHomeArticles();
    renderAllArticles();
  }

  /* ------------------------------------------------------------------------
     Downloads & Premium Vault
     ------------------------------------------------------------------------ */
  function buildResourceCard(item) {
    const owned = !item.isPremium || state.purchasedIds.includes(item.id);
    const badgeClass = !item.isPremium ? 'type-free' : owned ? 'type-owned' : 'type-premium';
    const badgeText = !item.isPremium ? 'GRATUITO' : owned ? 'DESBLOQUEADO' : 'PREMIUM';

    return `
      <div class="resource-card reveal">
        <div class="resource-card__top">
          <span class="resource-card__type ${badgeClass}">${badgeText}</span>
          <span class="resource-card__price ${!item.isPremium ? 'resource-card__price--free' : ''}">${owned && item.isPremium ? 'Pago ✓' : formatPrice(item)}</span>
        </div>
        <div>
          <h3 class="resource-card__title">${escapeHtml(item.title)}</h3>
          <p class="resource-card__desc">${escapeHtml(item.description)}</p>
        </div>
        <div class="resource-card__specs">
          <span>${escapeHtml(item.category)}</span>
          <span>• ${escapeHtml(item.version)}</span>
          <span>• ${escapeHtml(item.size)}</span>
          <span>• ${formatNumberCompact(item.downloadsCount || 0)} downloads</span>
        </div>
        <div class="resource-card__footer">
          <span style="font-family: var(--font-mono); font-size: 0.72rem; color: var(--text-muted);">${escapeHtml(item.format)}</span>
          ${owned
            ? `<button class="btn btn-teal btn-sm" data-download-action="${escapeHtml(item.id)}">Baixar Ficheiro ↓</button>`
            : `<button class="btn btn-gold btn-sm" data-download-action="${escapeHtml(item.id)}">Comprar & Baixar</button>`
          }
        </div>
      </div>
    `;
  }

  function renderHomeDownloads() {
    const grid = document.getElementById('homeDownloadsGrid');
    if (!grid) return;
    const freeTwo = state.downloads.filter(d => !d.isPremium).slice(0, 2);
    const paidTwo = state.downloads.filter(d => d.isPremium).slice(0, 2);
    grid.innerHTML = [...freeTwo, ...paidTwo].map(buildResourceCard).join('');
  }

  function renderFreeDownloads() {
    const tabs = document.getElementById('freeFilterTabs');
    const grid = document.getElementById('freeDownloadsGrid');
    if (!grid) return;
    const frees = state.downloads.filter(d => !d.isPremium);
    const cats = ['Todos', ...new Set(frees.map(d => d.category))];
    if (tabs) {
      tabs.innerHTML = cats.map(c => `<button class="tab-btn ${freeCategory === c ? 'active' : ''}" data-free-cat="${escapeHtml(c)}">${escapeHtml(c)}</button>`).join('');
    }
    const list = freeCategory === 'Todos' ? frees : frees.filter(d => d.category === freeCategory);
    grid.innerHTML = list.length ? list.map(buildResourceCard).join('') : `<div class="empty-state">Sem ficheiros gratuitos nesta categoria.</div>`;
    observeReveals();
  }

  function renderPremiumVault() {
    const grid = document.getElementById('premiumVaultGrid');
    if (!grid) return;

    document.querySelectorAll('.currency-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.currency === state.currency);
    });
    document.querySelectorAll('[data-pfilter]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.pfilter === premiumFilter);
    });

    const filtered = state.downloads.filter(item => {
      if (premiumFilter === 'free') return !item.isPremium;
      if (premiumFilter === 'premium') return item.isPremium;
      if (premiumFilter === 'owned') return !item.isPremium || state.purchasedIds.includes(item.id);
      return true;
    });

    grid.innerHTML = filtered.length
      ? filtered.map(buildResourceCard).join('')
      : `<div class="empty-state">Nenhum item encontrado neste filtro.</div>`;
    observeReveals();
  }

  function triggerDownloadOrCheckout(itemId) {
    const item = state.downloads.find(d => d.id === itemId);
    if (!item) return;

    const owned = !item.isPremium || state.purchasedIds.includes(item.id);
    if (owned) {
      startRealDownload(item);
    } else {
      openCheckoutModal(item);
    }
  }

  function startRealDownload(item) {
    item.downloadsCount = (item.downloadsCount || 0) + 1;
    saveState();

    document.getElementById('downloadModalTitle').textContent = 'Download em andamento';
    document.getElementById('downloadModalBody').innerHTML = `
      <p style="font-weight:600; font-size: 1rem;">${escapeHtml(item.title)}</p>
      <p style="color: var(--text-muted); font-size: 0.84rem; font-family: var(--font-mono);">${escapeHtml(item.fileName || item.title + '.txt')} • ${escapeHtml(item.size)}</p>
      <div class="download-progress-track">
        <div class="download-progress-fill" id="dlProgressFill"></div>
      </div>
      <div style="display:flex; justify-content:space-between; font-family: var(--font-mono); font-size: 0.78rem; color: var(--text-secondary);">
        <span id="dlStatusText">A verificar integridade...</span>
        <span id="dlPercentText">0%</span>
      </div>
    `;
    openModal('downloadModal');

    let pct = 0;
    const fill = document.getElementById('dlProgressFill');
    const pctText = document.getElementById('dlPercentText');
    const statusText = document.getElementById('dlStatusText');

    const timer = setInterval(() => {
      pct = Math.min(100, pct + Math.floor(Math.random() * 24) + 14);
      if (fill) fill.style.width = pct + '%';
      if (pctText) pctText.textContent = pct + '%';
      if (pct >= 100) {
        clearInterval(timer);
        if (statusText) statusText.textContent = 'Concluído! Ficheiro entregue ✓';

        // Trigger actual file download via Blob
        const content = item.fileContent || `west /tech — ${item.title}\n${item.description}\nCanal: ${state.settings.channelUrl}\n`;
        const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = item.fileName || `${item.id}.txt`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);

        launchConfetti();
        showToast(`Download concluído: ${item.title}`, 'success');
        renderHomeDownloads();
        renderFreeDownloads();
        renderPremiumVault();
        animateCounters();
      }
    }, 170);
  }

  function openCheckoutModal(item) {
    renderCheckoutContent(item);
    openModal('checkoutModal');
  }

  function renderCheckoutContent(item) {
    const methodsHtml = PAYMENT_METHODS.map(m => `
      <button type="button" class="pay-method-btn ${selectedPaymentMethod === m.id ? 'active' : ''}" data-pay-method="${m.id}">
        <span class="pay-method-btn__name">${escapeHtml(m.name)}</span>
        <span class="pay-method-btn__desc">${escapeHtml(m.desc)}</span>
      </button>
    `).join('');

    let fieldsHtml = '';
    if (selectedPaymentMethod === 'multicaixa') {
      fieldsHtml = `
        <div class="form-field">
          <label class="form-label" for="mcxPhone">Telemóvel associado ao Multicaixa Express</label>
          <input class="form-input" id="mcxPhone" type="tel" placeholder="+244 923 000 000" required value="+244 923 456 789">
        </div>
        <div class="demo-hint" style="margin-bottom:12px;">Referência automática gerada: <strong>ENT 00419 • REF 882 401 290</strong></div>
      `;
    } else if (selectedPaymentMethod === 'card') {
      fieldsHtml = `
        <div class="form-field">
          <label class="form-label" for="cardNum">Número do cartão (Visa / Mastercard)</label>
          <input class="form-input" id="cardNum" type="text" placeholder="4532 •••• •••• 8910" value="4532 8912 3400 8910" required>
        </div>
        <div class="form-grid">
          <div class="form-field">
            <label class="form-label" for="cardExp">Validade</label>
            <input class="form-input" id="cardExp" type="text" value="08/29" required>
          </div>
          <div class="form-field">
            <label class="form-label" for="cardCvv">CVV</label>
            <input class="form-input" id="cardCvv" type="text" value="314" required>
          </div>
        </div>
      `;
    } else if (selectedPaymentMethod === 'pix') {
      fieldsHtml = `
        <div class="demo-hint">
          <strong>Código Pix Copia e Cola (simulação):</strong><br>
          <code style="word-break:break-all;">00020126580014BR.GOV.BCB.PIX0136westtech-dionywest-demo-pix-2026</code>
        </div>
      `;
    } else if (selectedPaymentMethod === 'paypal') {
      fieldsHtml = `
        <div class="form-field">
          <label class="form-label" for="ppEmail">Email da tua conta PayPal</label>
          <input class="form-input" id="ppEmail" type="email" value="cliente@email.com" required>
        </div>
      `;
    } else {
      fieldsHtml = `
        <div class="demo-hint">Confirmação biométrica instantânea via <strong>Apple Pay / Google Pay</strong> no teu dispositivo.</div>
      `;
    }

    document.getElementById('checkoutModalBody').innerHTML = `
      <div class="checkout-summary">
        <div>
          <span class="resource-card__type type-premium">PACK PREMIUM</span>
          <div style="font-weight:700; font-size:1.05rem; margin-top:4px;">${escapeHtml(item.title)}</div>
          <div style="font-size:0.8rem; color:var(--text-muted);">${escapeHtml(item.version)} • Acesso vitalício</div>
        </div>
        <div style="font-family:var(--font-display); font-size:1.55rem; font-weight:700; color:var(--accent-gold);">${formatPrice(item)}</div>
      </div>

      <p class="form-label" style="margin-bottom:8px;">Escolhe o método de pagamento</p>
      <div class="checkout-methods">${methodsHtml}</div>

      <form id="checkoutForm">
        ${fieldsHtml}
        <button type="submit" class="btn btn-gold btn-full">Confirmar pagamento (${formatPrice(item)}) e desbloquear</button>
      </form>
      <p class="demo-note">Modo demonstração: nenhum valor real é cobrado. Para receber pagamentos reais em produção, integra Stripe, PayPal Checkout, Mercado Pago (Pix) ou ProxyPay/EMIS (Multicaixa Express).</p>
    `;

    document.querySelectorAll('[data-pay-method]').forEach(btn => {
      btn.addEventListener('click', () => {
        selectedPaymentMethod = btn.dataset.payMethod;
        renderCheckoutContent(item);
      });
    });

    document.getElementById('checkoutForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!state.purchasedIds.includes(item.id)) {
        state.purchasedIds.push(item.id);
      }
      state.orders.unshift({
        id: 'ORD-' + Date.now().toString().slice(-6),
        itemId: item.id,
        title: item.title,
        amountUsd: item.priceUsd,
        method: PAYMENT_METHODS.find(m => m.id === selectedPaymentMethod)?.name || selectedPaymentMethod,
        date: new Date().toISOString().slice(0, 10)
      });
      pushInAppNotification(
        'Acesso Premium desbloqueado!',
        `Já podes baixar "${item.title}" sempre que quiseres.`,
        'premium'
      );
      saveState();
      closeModal('checkoutModal');
      renderHomeDownloads();
      renderPremiumVault();
      startRealDownload(item);
    });
  }

  /* ------------------------------------------------------------------------
     YouTube Channel Hub
     ------------------------------------------------------------------------ */
  function renderChannelHub() {
    const vGrid = document.getElementById('channelVideosGrid');
    const sList = document.getElementById('channelScheduleList');

    if (vGrid) {
      vGrid.innerHTML = state.videos.map(v => `
        <div class="video-card reveal" data-open-video="${escapeHtml(v.id)}">
          <div class="video-card__thumb">
            <img src="${escapeHtml(v.image)}" alt="${escapeHtml(v.title)}" loading="lazy">
            <span class="play-btn-overlay" style="width:48px; height:48px;">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>
            </span>
            <span class="video-card__duration">${escapeHtml(v.duration)}</span>
          </div>
          <div class="video-card__body">
            <h3 class="video-card__title">${escapeHtml(v.title)}</h3>
            <div class="video-card__meta">${escapeHtml(v.views)} • ${escapeHtml(v.date)}</div>
          </div>
        </div>
      `).join('');
    }

    if (sList) {
      sList.innerHTML = state.upcoming.map(u => {
        const active = state.reminderIds.includes(u.id);
        return `
          <div class="schedule-item reveal">
            <div class="schedule-date">${escapeHtml(u.date)}<br><span style="font-weight:500; opacity:0.85;">${escapeHtml(u.time)}</span></div>
            <div>
              <div class="schedule-title">${escapeHtml(u.title)}</div>
              <div class="schedule-sub">${escapeHtml(u.subtitle)}</div>
            </div>
            <button class="btn ${active ? 'btn-teal' : 'btn-secondary'} btn-sm" data-reminder="${escapeHtml(u.id)}">
              ${active ? '✓ Lembrete ativo' : 'Ativar lembrete'}
            </button>
          </div>
        `;
      }).join('');
    }
  }

  function openVideoModal(videoId) {
    const v = state.videos.find(x => x.id === videoId) || state.videos[0];
    if (!v) return;
    document.getElementById('videoModalTitle').textContent = v.title;
    document.getElementById('videoModalBody').innerHTML = `
      <div style="position:relative; border-radius:var(--radius-md); overflow:hidden; margin-bottom:16px;">
        <img src="${escapeHtml(v.image)}" alt="${escapeHtml(v.title)}" style="width:100%; aspect-ratio:16/9; object-fit:cover;">
        <div style="position:absolute; inset:0; background:rgba(0,0,0,0.45); display:flex; align-items:center; justify-content:center;">
          <a href="${escapeHtml(v.url || state.settings.channelUrl)}" target="_blank" rel="noopener" class="btn btn-primary">
            ▶ Assistir no YouTube (Dionywest Tech)
          </a>
        </div>
      </div>
      <p style="color:var(--text-secondary); font-size:0.95rem; margin-bottom:12px;">${escapeHtml(v.summary)}</p>
      <div style="font-family:var(--font-mono); font-size:0.78rem; color:var(--text-muted);">${escapeHtml(v.views)} • Duração ${escapeHtml(v.duration)} • ${escapeHtml(v.date)}</div>
    `;
    openModal('videoModal');
  }

  /* ------------------------------------------------------------------------
     Notifications Engine (Browser Permission + In-App Center)
     ------------------------------------------------------------------------ */
  function renderNotifications() {
    const list = document.getElementById('notifList');
    const badge = document.getElementById('notifBadgeCount');
    const bellBtn = document.getElementById('notifBellBtn');
    const unread = state.notifications.filter(n => n.unread).length;

    if (badge) {
      badge.textContent = unread;
      badge.style.display = unread > 0 ? 'grid' : 'none';
    }
    if (bellBtn) {
      bellBtn.classList.toggle('bell-ringing', unread > 0);
    }
    if (list) {
      list.innerHTML = state.notifications.length
        ? state.notifications.map(n => `
          <div class="notif-item ${n.unread ? 'unread' : ''}" data-notif-id="${escapeHtml(n.id)}">
            <div class="notif-item__title">${escapeHtml(n.title)}</div>
            <div class="notif-item__body">${escapeHtml(n.body)}</div>
            <div class="notif-item__time">${escapeHtml(n.time)}</div>
          </div>
        `).join('')
        : `<div style="padding:24px; text-align:center; color:var(--text-muted); font-size:0.86rem;">Sem notificações neste momento.</div>`;
    }
  }

  function pushInAppNotification(title, body, targetView = null, targetArticleId = null) {
    state.notifications.unshift({
      id: 'notif-' + Date.now(),
      title,
      body,
      time: 'Agora mesmo',
      unread: true,
      targetView,
      targetArticleId
    });
    state.notifications = state.notifications.slice(0, 20);
    saveState();
    renderNotifications();

    if (state.pushSubscribed && typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      try {
        new Notification(title, { body, icon: 'assets/hero-ai.jpg' });
      } catch {
        // Ignore if environment restricts Notification constructor
      }
    }
  }

  async function requestPushPermission() {
    if (state.pushSubscribed) {
      pushInAppNotification(
        'Teste ao vivo — west /tech',
        'As tuas notificações estão ativas! Vais receber aviso sempre que houver novidades.',
        'home'
      );
      showToast('Alerta de teste enviado para o teu sino!', 'accent');
      return;
    }

    if (typeof Notification !== 'undefined' && Notification.requestPermission) {
      try {
        const perm = await Notification.requestPermission();
        if (perm === 'granted') {
          if (window.WestTechBackend?.isEnabled() && window.WESTTECH_CONFIG?.VAPID_PUBLIC_KEY) {
            try {
              await window.WestTechBackend.subscribeBrowserPush();
            } catch (pushErr) {
              console.warn('Web Push backend fallback:', pushErr);
            }
          }
          state.pushSubscribed = true;
          saveState();
          renderSettings();
          launchConfetti();
          pushInAppNotification(
            'Bem-vindo aos alertas west /tech!',
            'Serás avisado imediatamente sempre que o Dionywest Tech lançar novidades.',
            'home'
          );
          showToast('Notificações do navegador ativadas com sucesso!', 'success');
          return;
        }
      } catch {
        // Fallback smoothly to in-app alerts
      }
    }

    // Graceful in-app subscription if browser denies/blocks native prompt
    state.pushSubscribed = true;
    saveState();
    renderSettings();
    launchConfetti();
    showToast('Alertas internos west /tech ativados!', 'success');
  }

  /* ------------------------------------------------------------------------
     Admin CMS Studio
     ------------------------------------------------------------------------ */
  function openAdminFlow() {
    if (state.isAdmin) {
      renderAdminCms();
      openModal('adminCmsModal');
    } else {
      document.getElementById('adminLoginError').style.display = 'none';
      document.getElementById('adminPasswordInput').value = '';
      openModal('adminLoginModal');
    }
  }

  function renderAdminCms() {
    const body = document.getElementById('adminCmsBody');
    if (!body) return;

    const tabs = [
      { id: 'overview', label: 'Visão Geral' },
      { id: 'articles', label: `Artigos (${state.articles.length})` },
      { id: 'downloads', label: `Downloads & Premium (${state.downloads.length})` },
      { id: 'settings', label: 'Editar Site' },
      { id: 'broadcast', label: 'Enviar Notificação' }
    ];

    const tabsHtml = `
      <div class="admin-tabs">
        ${tabs.map(t => `<button class="tab-btn ${activeAdminTab === t.id ? 'active' : ''}" data-admin-tab="${t.id}">${t.label}</button>`).join('')}
      </div>
    `;

    let panelHtml = '';

    if (activeAdminTab === 'overview') {
      const totalViews = state.articles.reduce((s, a) => s + (a.views || 0), 0);
      const totalDl = state.downloads.reduce((s, d) => s + (d.downloadsCount || 0), 0);
      const totalRevenue = state.orders.reduce((s, o) => s + (o.amountUsd || 0), 0);
      panelHtml = `
        <div class="admin-kpis">
          <div class="kpi-card">
            <div class="kpi-card__label">Leituras Totais</div>
            <div class="kpi-card__value">${formatNumberCompact(totalViews)}</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-card__label">Downloads Totais</div>
            <div class="kpi-card__value">${formatNumberCompact(totalDl)}</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-card__label">Vendas (Simuladas)</div>
            <div class="kpi-card__value">$${totalRevenue}</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-card__label">Artigos Publicados</div>
            <div class="kpi-card__value">${state.articles.length}</div>
          </div>
        </div>
        <div style="background: var(--bg-elevated); padding:18px; border-radius:var(--radius-md); border:1px solid var(--border-hairline); display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:14px;">
          <div>
            <strong>Ações rápidas do administrador</strong>
            <p style="font-size:0.84rem; color:var(--text-secondary);">Publica um novo artigo, adiciona ficheiros pagos/gratuitos ou dispara um alerta para todos os visitantes.</p>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button class="btn btn-primary btn-sm" data-admin-tab="articles">+ Novo Artigo</button>
            <button class="btn btn-gold btn-sm" data-admin-tab="downloads">+ Novo Ficheiro</button>
            <button class="btn btn-secondary btn-sm" id="resetDemoBtn">Repor dados originais</button>
          </div>
        </div>
      `;
    } else if (activeAdminTab === 'articles') {
      const ed = editingArticleId ? state.articles.find(a => a.id === editingArticleId) : null;
      panelHtml = `
        <form id="adminArticleForm" style="background:var(--bg-elevated); padding:18px; border-radius:var(--radius-md); border:1px solid var(--border-hairline); margin-bottom:20px;">
          <strong style="display:block; margin-bottom:12px;">${ed ? 'Editar Artigo' : 'Publicar Novo Artigo'}</strong>
          <div class="form-grid">
            <div class="form-field full">
              <label class="form-label">Título do artigo</label>
              <input class="form-input" name="title" required value="${escapeHtml(ed?.title || '')}" placeholder="Ex: Testámos o novo portátil ultrafino com chip IA">
            </div>
            <div class="form-field">
              <label class="form-label">Categoria</label>
              <input class="form-input" name="category" required value="${escapeHtml(ed?.category || 'IA & Futuro')}">
            </div>
            <div class="form-field">
              <label class="form-label">Tempo de leitura</label>
              <input class="form-input" name="readTime" required value="${escapeHtml(ed?.readTime || '5 min')}">
            </div>
            <div class="form-field">
              <label class="form-label">Imagem de capa</label>
              <select class="form-select" name="image">
                ${IMAGE_OPTIONS.map(opt => `<option value="${opt.value}" ${ed?.image === opt.value ? 'selected' : ''}>${opt.label}</option>`).join('')}
              </select>
            </div>
            <div class="form-field">
              <label class="form-label">Destacar no topo do site?</label>
              <select class="form-select" name="featured">
                <option value="false" ${!ed?.featured ? 'selected' : ''}>Não</option>
                <option value="true" ${ed?.featured ? 'selected' : ''}>Sim (Hero principal)</option>
              </select>
            </div>
            <div class="form-field full">
              <label class="form-label">Resumo curto</label>
              <input class="form-input" name="excerpt" required value="${escapeHtml(ed?.excerpt || '')}" placeholder="Resumo apelativo que aparece no card...">
            </div>
            <div class="form-field full">
              <label class="form-label">Conteúdo completo (aceita parágrafos e HTML simples)</label>
              <textarea class="form-textarea" name="content" required>${escapeHtml(ed?.content || '<p>Escreve aqui o conhecimento completo do artigo...</p>')}</textarea>
            </div>
          </div>
          <div style="display:flex; gap:8px;">
            <button type="submit" class="btn btn-primary btn-sm">${ed ? 'Guardar Alterações' : 'Publicar Agora'}</button>
            ${ed ? `<button type="button" class="btn btn-secondary btn-sm" id="cancelEditArticle">Cancelar</button>` : ''}
          </div>
        </form>

        <div class="admin-list">
          ${state.articles.map(a => `
            <div class="admin-row">
              <div class="admin-row__info">
                <div class="admin-row__title">${a.featured ? '★ ' : ''}${escapeHtml(a.title)}</div>
                <div class="admin-row__meta">${escapeHtml(a.category)} • ${formatDatePt(a.date)} • ${formatNumberCompact(a.views || 0)} leituras</div>
              </div>
              <div class="admin-row__actions">
                <button class="btn btn-secondary btn-sm" data-edit-article="${escapeHtml(a.id)}">Editar</button>
                <button class="btn btn-secondary btn-sm" style="color:var(--accent-signal);" data-delete-article="${escapeHtml(a.id)}">Apagar</button>
              </div>
            </div>
          `).join('')}
        </div>
      `;
    } else if (activeAdminTab === 'downloads') {
      const ed = editingDownloadId ? state.downloads.find(d => d.id === editingDownloadId) : null;
      panelHtml = `
        <form id="adminDownloadForm" style="background:var(--bg-elevated); padding:18px; border-radius:var(--radius-md); border:1px solid var(--border-hairline); margin-bottom:20px;">
          <strong style="display:block; margin-bottom:12px;">${ed ? 'Editar Ficheiro' : 'Adicionar Novo Download / Pack Premium'}</strong>
          <div class="form-grid">
            <div class="form-field full">
              <label class="form-label">Nome do ficheiro / pack</label>
              <input class="form-input" name="title" required value="${escapeHtml(ed?.title || '')}" placeholder="Ex: Pack de Prompts IA 2026">
            </div>
            <div class="form-field">
              <label class="form-label">Categoria</label>
              <select class="form-select" name="category">
                <option value="Guias & E-books" ${ed?.category === 'Guias & E-books' ? 'selected' : ''}>Guias & E-books</option>
                <option value="Templates & Código" ${ed?.category === 'Templates & Código' ? 'selected' : ''}>Templates & Código</option>
                <option value="Softwares" ${ed?.category === 'Softwares' ? 'selected' : ''}>Softwares</option>
              </select>
            </div>
            <div class="form-field">
              <label class="form-label">Tipo</label>
              <select class="form-select" name="isPremium">
                <option value="false" ${!ed?.isPremium ? 'selected' : ''}>Gratuito</option>
                <option value="true" ${ed?.isPremium ? 'selected' : ''}>Pago (Aba Premium)</option>
              </select>
            </div>
            <div class="form-field">
              <label class="form-label">Preço em USD ($)</label>
              <input class="form-input" type="number" min="0" name="priceUsd" value="${ed?.priceUsd ?? 0}">
            </div>
            <div class="form-field">
              <label class="form-label">Preço em AOA (Kz)</label>
              <input class="form-input" type="number" min="0" name="priceAoa" value="${ed?.priceAoa ?? 0}">
            </div>
            <div class="form-field">
              <label class="form-label">Versão</label>
              <input class="form-input" name="version" value="${escapeHtml(ed?.version || 'v1.0')}">
            </div>
            <div class="form-field">
              <label class="form-label">Tamanho exibido</label>
              <input class="form-input" name="size" value="${escapeHtml(ed?.size || '2.4 MB')}">
            </div>
            <div class="form-field full">
              <label class="form-label">Descrição</label>
              <input class="form-input" name="description" required value="${escapeHtml(ed?.description || '')}">
            </div>
            <div class="form-field full">
              <label class="form-label">Conteúdo real gerado ao baixar (.txt / .md / .json)</label>
              <textarea class="form-textarea" name="fileContent">${escapeHtml(ed?.fileContent || 'west /tech — Recurso exclusivo Dionywest Tech')}</textarea>
            </div>
          </div>
          <div style="display:flex; gap:8px;">
            <button type="submit" class="btn btn-gold btn-sm">${ed ? 'Guardar Ficheiro' : 'Adicionar ao Cofre'}</button>
            ${ed ? `<button type="button" class="btn btn-secondary btn-sm" id="cancelEditDownload">Cancelar</button>` : ''}
          </div>
        </form>

        <div class="admin-list">
          ${state.downloads.map(d => `
            <div class="admin-row">
              <div class="admin-row__info">
                <div class="admin-row__title">${d.isPremium ? '★ [PAGO] ' : '[GRÁTIS] '}${escapeHtml(d.title)}</div>
                <div class="admin-row__meta">${escapeHtml(d.category)} • ${formatPrice(d)} • ${formatNumberCompact(d.downloadsCount || 0)} downloads</div>
              </div>
              <div class="admin-row__actions">
                <button class="btn btn-secondary btn-sm" data-edit-download="${escapeHtml(d.id)}">Editar</button>
                <button class="btn btn-secondary btn-sm" style="color:var(--accent-signal);" data-delete-download="${escapeHtml(d.id)}">Apagar</button>
              </div>
            </div>
          `).join('')}
        </div>
      `;
    } else if (activeAdminTab === 'settings') {
      const s = state.settings;
      panelHtml = `
        <form id="adminSettingsForm">
          <div class="form-grid">
            <div class="form-field">
              <label class="form-label">Etiqueta do aviso no topo</label>
              <input class="form-input" name="announcementTag" value="${escapeHtml(s.announcementTag)}">
            </div>
            <div class="form-field">
              <label class="form-label">Link do canal YouTube</label>
              <input class="form-input" name="channelUrl" value="${escapeHtml(s.channelUrl)}">
            </div>
            <div class="form-field full">
              <label class="form-label">Mensagem da barra superior</label>
              <input class="form-input" name="announcementText" value="${escapeHtml(s.announcementText)}">
            </div>
            <div class="form-field full">
              <label class="form-label">Linha superior (Hero Kicker)</label>
              <input class="form-input" name="heroKicker" value="${escapeHtml(s.heroKicker)}">
            </div>
            <div class="form-field full">
              <label class="form-label">Título principal do site (Hero H1)</label>
              <input class="form-input" name="heroTitle" value="${escapeHtml(s.heroTitle)}">
            </div>
            <div class="form-field full">
              <label class="form-label">Subtítulo do site</label>
              <textarea class="form-textarea" name="heroSubtitle">${escapeHtml(s.heroSubtitle)}</textarea>
            </div>
          </div>
          <button type="submit" class="btn btn-primary">Guardar Alterações no Site</button>
        </form>
      `;
    } else if (activeAdminTab === 'broadcast') {
      panelHtml = `
        <form id="adminBroadcastForm" style="background:var(--bg-elevated); padding:20px; border-radius:var(--radius-md); border:1px solid var(--border-hairline);">
          <strong style="display:block; margin-bottom:6px;">Disparar Notificação para Visitantes</strong>
          <p style="font-size:0.85rem; color:var(--text-secondary); margin-bottom:16px;">Avisa instantaneamente quem ativou o sino no <strong>west /tech</strong> sobre um novo vídeo do Dionywest Tech ou novo arquivo.</p>
          <div class="form-field">
            <label class="form-label">Título da notificação</label>
            <input class="form-input" name="title" required placeholder="Ex: Novo vídeo no Dionywest Tech!">
          </div>
          <div class="form-field">
            <label class="form-label">Mensagem curta</label>
            <textarea class="form-textarea" name="body" required placeholder="Ex: Acabou de sair o review completo + arquivo grátis para download!"></textarea>
          </div>
          <button type="submit" class="btn btn-primary">Enviar Alerta Agora</button>
        </form>
      `;
    }

    body.innerHTML = tabsHtml + panelHtml;
    bindAdminEvents();
  }

  function bindAdminEvents() {
    document.querySelectorAll('[data-admin-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        activeAdminTab = btn.dataset.adminTab;
        editingArticleId = null;
        editingDownloadId = null;
        renderAdminCms();
      });
    });

    document.getElementById('resetDemoBtn')?.addEventListener('click', () => {
      if (confirm('Repor todos os artigos, ficheiros e configurações para o estado inicial?')) {
        localStorage.removeItem(STORAGE_KEY);
        state = {
          ...clone(WESTTECH_DEFAULTS),
          likedIds: [],
          bookmarkedIds: [],
          purchasedIds: [],
          reminderIds: [],
          orders: [],
          theme: state.theme,
          currency: 'AOA',
          pushSubscribed: false,
          isAdmin: true
        };
        saveState();
        renderAll();
        renderAdminCms();
        showToast('Dados de demonstração repostos com sucesso!', 'success');
      }
    });

    // Article CRUD
    document.getElementById('adminArticleForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const isFeatured = fd.get('featured') === 'true';
      if (isFeatured) state.articles.forEach(a => a.featured = false);

      try {
        if (editingArticleId) {
          const target = state.articles.find(a => a.id === editingArticleId);
          if (target) {
            target.title = fd.get('title');
            target.category = fd.get('category');
            target.readTime = fd.get('readTime');
            target.image = fd.get('image');
            target.excerpt = fd.get('excerpt');
            target.content = fd.get('content');
            target.featured = isFeatured;
            if (window.WestTechBackend?.isEnabled()) {
              await window.WestTechBackend.upsertArticle(target, true);
            }
          }
          showToast('Artigo atualizado no site!', 'success');
        } else {
          let newArt = {
            id: 'art-' + Date.now(),
            title: fd.get('title'),
            category: fd.get('category'),
            readTime: fd.get('readTime'),
            image: fd.get('image'),
            excerpt: fd.get('excerpt'),
            content: fd.get('content'),
            featured: isFeatured,
            date: new Date().toISOString().slice(0, 10),
            author: 'Dionywest',
            views: 1,
            likes: 0,
            youtubeUrl: state.settings.channelUrl
          };
          if (window.WestTechBackend?.isEnabled()) {
            const saved = await window.WestTechBackend.upsertArticle(newArt, false);
            if (saved) newArt = saved;
            await window.WestTechBackend.createNotification('Novo artigo publicado!', newArt.title, 'articles');
          }
          state.articles.unshift(newArt);
          pushInAppNotification('Novo artigo publicado!', newArt.title, 'articles', newArt.id);
          showToast('Novo artigo publicado ao vivo!', 'success');
        }
      } catch (err) {
        showToast('Erro ao guardar no Supabase: ' + err.message, 'accent');
        return;
      }

      editingArticleId = null;
      saveState();
      renderAll();
      renderAdminCms();
    });

    document.getElementById('cancelEditArticle')?.addEventListener('click', () => {
      editingArticleId = null;
      renderAdminCms();
    });

    document.querySelectorAll('[data-edit-article]').forEach(btn => {
      btn.addEventListener('click', () => {
        editingArticleId = btn.dataset.editArticle;
        renderAdminCms();
      });
    });

    document.querySelectorAll('[data-delete-article]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.dataset.deleteArticle;
        try {
          if (window.WestTechBackend?.isEnabled()) {
            await window.WestTechBackend.deleteArticle(id);
          }
        } catch (err) {
          showToast('Erro ao apagar no Supabase: ' + err.message, 'accent');
          return;
        }
        state.articles = state.articles.filter(a => a.id !== id);
        saveState();
        renderAll();
        renderAdminCms();
        showToast('Artigo removido.');
      });
    });

    // Download CRUD
    document.getElementById('adminDownloadForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const isPremium = fd.get('isPremium') === 'true';
      const priceUsd = Number(fd.get('priceUsd') || 0);
      const priceAoa = Number(fd.get('priceAoa') || priceUsd * 900);

      try {
        if (editingDownloadId) {
          const target = state.downloads.find(d => d.id === editingDownloadId);
          if (target) {
            target.title = fd.get('title');
            target.category = fd.get('category');
            target.isPremium = isPremium;
            target.priceUsd = isPremium ? priceUsd : 0;
            target.priceAoa = isPremium ? priceAoa : 0;
            target.priceBrl = isPremium ? Math.round(priceUsd * 5.6) : 0;
            target.version = fd.get('version');
            target.size = fd.get('size');
            target.description = fd.get('description');
            target.fileContent = fd.get('fileContent');
            if (window.WestTechBackend?.isEnabled()) {
              await window.WestTechBackend.upsertDownload(target, true);
            }
          }
          showToast('Ficheiro atualizado!', 'success');
        } else {
          let newItem = {
            id: 'dl-' + Date.now(),
            title: fd.get('title'),
            category: fd.get('category'),
            isPremium,
            priceUsd: isPremium ? priceUsd : 0,
            priceAoa: isPremium ? priceAoa : 0,
            priceBrl: isPremium ? Math.round(priceUsd * 5.6) : 0,
            version: fd.get('version') || 'v1.0',
            size: fd.get('size') || '2.0 MB',
            format: isPremium ? 'PACK PRO' : 'TXT / PACK',
            downloadsCount: 0,
            description: fd.get('description'),
            fileName: fd.get('title').toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.txt',
            fileContent: fd.get('fileContent')
          };
          if (window.WestTechBackend?.isEnabled()) {
            const saved = await window.WestTechBackend.upsertDownload(newItem, false);
            if (saved) newItem = { ...newItem, ...saved };
          }
          state.downloads.unshift(newItem);
          pushInAppNotification(
            isPremium ? 'Novo Pack Premium disponível!' : 'Novo Download Gratuito!',
            newItem.title,
            isPremium ? 'premium' : 'downloads'
          );
          showToast('Recurso adicionado ao cofre!', 'success');
        }
      } catch (err) {
        showToast('Erro ao guardar no Supabase: ' + err.message, 'accent');
        return;
      }

      editingDownloadId = null;
      saveState();
      renderAll();
      renderAdminCms();
    });

    document.getElementById('cancelEditDownload')?.addEventListener('click', () => {
      editingDownloadId = null;
      renderAdminCms();
    });

    document.querySelectorAll('[data-edit-download]').forEach(btn => {
      btn.addEventListener('click', () => {
        editingDownloadId = btn.dataset.editDownload;
        renderAdminCms();
      });
    });

    document.querySelectorAll('[data-delete-download]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.dataset.deleteDownload;
        try {
          if (window.WestTechBackend?.isEnabled()) {
            await window.WestTechBackend.deleteDownload(id);
          }
        } catch (err) {
          showToast('Erro ao apagar no Supabase: ' + err.message, 'accent');
          return;
        }
        state.downloads = state.downloads.filter(d => d.id !== id);
        saveState();
        renderAll();
        renderAdminCms();
        showToast('Ficheiro removido do cofre.');
      });
    });

    // Site Settings Form
    document.getElementById('adminSettingsForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      state.settings.announcementTag = fd.get('announcementTag');
      state.settings.announcementText = fd.get('announcementText');
      state.settings.channelUrl = fd.get('channelUrl');
      state.settings.heroKicker = fd.get('heroKicker');
      state.settings.heroTitle = fd.get('heroTitle');
      state.settings.heroSubtitle = fd.get('heroSubtitle');
      try {
        if (window.WestTechBackend?.isEnabled()) {
          await window.WestTechBackend.updateSettings(state.settings);
        }
      } catch (err) {
        showToast('Erro ao guardar configurações no Supabase: ' + err.message, 'accent');
        return;
      }
      saveState();
      renderSettings();
      showToast('Configurações do site atualizadas ao vivo!', 'success');
    });

    // Push Notification Broadcast
    document.getElementById('adminBroadcastForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const title = fd.get('title');
      const body = fd.get('body');
      if (window.WestTechBackend?.isEnabled()) {
        try {
          await window.WestTechBackend.createNotification(title, body, 'home');
          if (window.WESTTECH_CONFIG?.VAPID_PUBLIC_KEY) {
            await window.WestTechBackend.broadcastPush({ title, body, url: '/' });
          }
        } catch (err) {
          showToast('Alerta salvo localmente (Supabase avisou): ' + err.message, 'accent');
        }
      }
      pushInAppNotification(title, body, 'home');
      showToast('Notificação enviada para os visitantes!', 'accent');
      launchConfetti();
      e.target.reset();
    });
  }

  /* ------------------------------------------------------------------------
     Modal Utilities
     ------------------------------------------------------------------------ */
  function openModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.remove('open');
    if (!document.querySelector('.modal-backdrop.open')) {
      document.body.style.overflow = '';
    }
  }

  /* ------------------------------------------------------------------------
     Global Event Delegation
     ------------------------------------------------------------------------ */
  function attachListeners() {
    // Scroll Progress & Sticky Header Shadow
    window.addEventListener('scroll', () => {
      const scrolled = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? (scrolled / docHeight) * 100 : 0;
      const bar = document.getElementById('readingProgress');
      if (bar) bar.style.width = `${pct}%`;
      document.getElementById('siteHeader')?.classList.toggle('scrolled', scrolled > 12);
    }, { passive: true });

    // Theme toggle
    document.getElementById('themeToggleBtn')?.addEventListener('click', () => {
      applyTheme(state.theme === 'dark' ? 'light' : 'dark');
    });

    // Mobile Menu
    document.getElementById('mobileMenuBtn')?.addEventListener('click', () => {
      document.getElementById('mobileNav')?.classList.toggle('open');
    });

    // Notification Bell & Dropdown
    document.getElementById('notifBellBtn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      document.getElementById('notifDropdown')?.classList.toggle('open');
    });

    document.getElementById('markAllReadBtn')?.addEventListener('click', () => {
      state.notifications.forEach(n => n.unread = false);
      saveState();
      renderNotifications();
    });

    ['enablePushFromDropdown', 'heroNotifyBtn', 'stripNotifyBtn', 'footerNotifyTrigger'].forEach(id => {
      document.getElementById(id)?.addEventListener('click', requestPushPermission);
    });

    // Admin Trigger & Logout
    ['adminOpenBtn', 'footerAdminBtn'].forEach(id => {
      document.getElementById(id)?.addEventListener('click', openAdminFlow);
    });

    document.getElementById('adminLoginForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('adminEmailInput').value.trim().toLowerCase();
      const pass = document.getElementById('adminPasswordInput').value;
      const errEl = document.getElementById('adminLoginError');
      errEl.style.display = 'none';

      if (window.WestTechBackend?.isEnabled()) {
        try {
          await window.WestTechBackend.signInAdmin(email, pass);
          state.isAdmin = true;
          saveState();
          renderSettings();
          closeModal('adminLoginModal');
          activeAdminTab = 'overview';
          renderAdminCms();
          openModal('adminCmsModal');
          showToast('Sessão Admin autenticada via Supabase!', 'success');
        } catch (authErr) {
          errEl.textContent = authErr.message || 'Falha no login de administrador.';
          errEl.style.display = 'block';
        }
        return;
      }

      if (email === ADMIN_EMAIL && pass === ADMIN_PASS) {
        state.isAdmin = true;
        saveState();
        renderSettings();
        closeModal('adminLoginModal');
        activeAdminTab = 'overview';
        renderAdminCms();
        openModal('adminCmsModal');
        showToast('Bem-vindo de volta, Admin Dionywest!', 'success');
      } else {
        errEl.textContent = 'Credenciais incorretas. Usa admin@westtech.ao / dionywest2026';
        errEl.style.display = 'block';
      }
    });

    document.getElementById('adminLogoutBtn')?.addEventListener('click', async () => {
      if (window.WestTechBackend?.isEnabled()) {
        await window.WestTechBackend.signOutAdmin();
      }
      state.isAdmin = false;
      saveState();
      renderSettings();
      closeModal('adminCmsModal');
      showToast('Sessão de administrador terminada.');
    });

    // Search Input
    document.getElementById('articleSearchInput')?.addEventListener('input', (e) => {
      articleSearch = e.target.value;
      renderAllArticles();
    });

    // Ctrl+K shortcut focuses search
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        switchView('articles');
        setTimeout(() => document.getElementById('articleSearchInput')?.focus(), 180);
      }
      if (e.key === 'Escape') {
        document.querySelectorAll('.modal-backdrop.open').forEach(m => closeModal(m.id));
        document.getElementById('notifDropdown')?.classList.remove('open');
      }
    });

    // Home Channel Play button
    document.getElementById('homeChannelPlayBtn')?.addEventListener('click', () => {
      openVideoModal(state.videos[0]?.id);
    });

    // Close modal buttons & backdrop click
    document.querySelectorAll('[data-close]').forEach(btn => {
      btn.addEventListener('click', () => closeModal(btn.dataset.close));
    });

    document.querySelectorAll('.modal-backdrop').forEach(backdrop => {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) closeModal(backdrop.id);
      });
    });

    // Global delegated clicks
    document.addEventListener('click', (e) => {
      // Close notif dropdown when clicking outside
      const dd = document.getElementById('notifDropdown');
      if (dd && dd.classList.contains('open') && !dd.contains(e.target) && !e.target.closest('#notifBellBtn')) {
        dd.classList.remove('open');
      }

      const navTarget = e.target.closest('[data-nav]');
      if (navTarget) {
        e.preventDefault();
        switchView(navTarget.dataset.nav);
        return;
      }

      const likeBtn = e.target.closest('[data-like-article]');
      if (likeBtn) {
        e.stopPropagation();
        const id = likeBtn.dataset.likeArticle;
        const art = state.articles.find(a => a.id === id);
        if (art) {
          if (state.likedIds.includes(id)) {
            state.likedIds = state.likedIds.filter(x => x !== id);
            art.likes = Math.max(0, (art.likes || 1) - 1);
          } else {
            state.likedIds.push(id);
            art.likes = (art.likes || 0) + 1;
            showToast('Adicionado aos artigos que gostaste!', 'accent');
          }
          saveState();
          renderHomeArticles();
          renderAllArticles();
          if (likeBtn.id === 'modalLikeBtn') {
            likeBtn.textContent = `${state.likedIds.includes(id) ? '♥ Gostei' : '♡ Gostar'} (${art.likes})`;
          }
        }
        return;
      }

      const saveBtn = e.target.closest('[data-save-article]');
      if (saveBtn) {
        e.stopPropagation();
        const id = saveBtn.dataset.saveArticle;
        if (state.bookmarkedIds.includes(id)) {
          state.bookmarkedIds = state.bookmarkedIds.filter(x => x !== id);
          showToast('Removido dos guardados.');
        } else {
          state.bookmarkedIds.push(id);
          showToast('Artigo guardado na tua lista!', 'success');
        }
        saveState();
        renderHomeArticles();
        renderAllArticles();
        return;
      }

      const artCard = e.target.closest('[data-open-article]');
      if (artCard) {
        openArticleModal(artCard.dataset.openArticle);
        return;
      }

      const dlBtn = e.target.closest('[data-download-action]');
      if (dlBtn) {
        e.stopPropagation();
        triggerDownloadOrCheckout(dlBtn.dataset.downloadAction);
        return;
      }

      const artCatBtn = e.target.closest('[data-art-cat]');
      if (artCatBtn) {
        articleCategory = artCatBtn.dataset.artCat;
        renderArticleFilters();
        renderAllArticles();
        return;
      }

      const freeCatBtn = e.target.closest('[data-free-cat]');
      if (freeCatBtn) {
        freeCategory = freeCatBtn.dataset.freeCat;
        renderFreeDownloads();
        return;
      }

      const pFilterBtn = e.target.closest('[data-pfilter]');
      if (pFilterBtn) {
        premiumFilter = pFilterBtn.dataset.pfilter;
        renderPremiumVault();
        return;
      }

      const curBtn = e.target.closest('[data-currency]');
      if (curBtn) {
        state.currency = curBtn.dataset.currency;
        saveState();
        renderHomeDownloads();
        renderPremiumVault();
        return;
      }

      const vidCard = e.target.closest('[data-open-video]');
      if (vidCard) {
        openVideoModal(vidCard.dataset.openVideo);
        return;
      }

      const remBtn = e.target.closest('[data-reminder]');
      if (remBtn) {
        const id = remBtn.dataset.reminder;
        if (state.reminderIds.includes(id)) {
          state.reminderIds = state.reminderIds.filter(x => x !== id);
          showToast('Lembrete removido.');
        } else {
          state.reminderIds.push(id);
          showToast('Lembrete ativado! Vais ser avisado antes da estreia.', 'success');
        }
        saveState();
        renderChannelHub();
        return;
      }

      const notifItem = e.target.closest('[data-notif-id]');
      if (notifItem) {
        const n = state.notifications.find(x => x.id === notifItem.dataset.notifId);
        if (n) {
          n.unread = false;
          saveState();
          renderNotifications();
          document.getElementById('notifDropdown')?.classList.remove('open');
          if (n.targetArticleId) openArticleModal(n.targetArticleId);
          else if (n.targetView) switchView(n.targetView);
        }
      }
    });
  }

  function renderAll() {
    applyTheme(state.theme);
    renderSettings();
    renderMarquee();
    renderHeroFeatured();
    renderHomeArticles();
    renderArticleFilters();
    renderAllArticles();
    renderHomeDownloads();
    renderFreeDownloads();
    renderPremiumVault();
    renderChannelHub();
    renderNotifications();
    observeReveals();
    animateCounters();
  }

  document.addEventListener('DOMContentLoaded', async () => {
    attachListeners();
    renderAll();

    if (window.WestTechBackend?.isEnabled()) {
      try {
        const remote = await window.WestTechBackend.fetchAllPublicData();
        if (remote.settings) state.settings = { ...state.settings, ...remote.settings };
        if (remote.articles?.length) state.articles = remote.articles;
        if (remote.downloads?.length) state.downloads = remote.downloads;
        if (remote.notifications?.length) state.notifications = remote.notifications;
        state.isAdmin = Boolean(window.WestTechBackend.getSession()?.access_token);
        renderAll();
      } catch (err) {
        console.warn('Falha ao sincronizar com Supabase (a usar cache local):', err);
      }
    }
  });
document.querySelectorAll('.tab-btn').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
    
    button.classList.add('active');
    const target = button.getAttribute('data-target');
    document.addEventListener('DOMContentLoaded', () => {
  const showQuickToast = (msg) => {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = 'toast show';
    toast.textContent = msg;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);

  };

  // Menu móvel
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileNav = document.getElementById('mobileNav');
  if (mobileMenuBtn && mobileNav) {
    mobileMenuBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      mobileNav.classList.toggle('open');
    });
  }

  // Tema
  const themeToggleBtn = document.getElementById('themeToggleBtn');
  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const html = document.documentElement;
      const current = html.getAttribute('data-theme') || 'dark';
      const next = current === 'dark' ? 'light' : 'dark';
      html.setAttribute('data-theme', next);
      localStorage.setItem('wt_theme', next);
      showQuickToast(next === 'light' ? 'Tema claro ativado' : 'Tema escuro ativado');
    });
    const saved = localStorage.getItem('wt_theme');
    
    if (saved) document.documentElement.setAttribute('data-theme', saved);
  }

  // Notificações
  const notifBellBtn = document.getElementById('notifBellBtn');
  const notifDropdown = document.getElementById('notifDropdown');
  if (notifBellBtn && notifDropdown) {
    notifBellBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      notifDropdown.classList.toggle('open');
    });
  }

  // Admin
  const adminOpenBtn = document.getElementById('adminOpenBtn');

  const adminLoginModal = document.getElementById('adminLoginModal');
  if (adminOpenBtn && adminLoginModal) {
    adminOpenBtn.addEventListener('click', () => {
      adminLoginModal.classList.add('open');
      adminLoginModal.setAttribute('aria-hidden', 'false');
    });
  }

  // Fechar modais
  document.querySelectorAll('[data-close]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-close');
      const modal = document.getElementById(targetId);
      if (modal) {
        modal.classList.remove('open');
        modal.setAttribute('aria-hidden', 'true');
      }
    });
  });

  // Fechar menus ao clicar fora
  document.addEventListener('click', () => {
    if (notifDropdown) notifDropdown.classList.remove('open');
  });

  // Alertas
  document.querySelectorAll('button').forEach((btn) => {
    if (btn.textContent.trim().toLowerCase().includes('ativar alertas')) {
      btn.addEventListener('click', () => {
        btn.textContent = 'Alertas ativados';
        btn.disabled = true;
        showQuickToast('Notificações ativadas com sucesso!');
      });
    }
  });
});

  });
});
})();
