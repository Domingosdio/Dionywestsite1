/* ==========================================================================
   west /tech — Adaptador Backend de Produção (Supabase Auth + DB + Functions)
   Compatível tanto com chaves novas `sb_publishable_...` quanto legacy JWT.
   ========================================================================== */

window.WestTechBackend = (function () {
  const cfg = () => window.WESTTECH_CONFIG || {};
  const enabled = () => Boolean(
    cfg().USE_SUPABASE &&
    cfg().SUPABASE_URL &&
    cfg().SUPABASE_ANON_KEY &&
    !cfg().SUPABASE_URL.includes('TEU-PROJETO')
  );
  const TOKEN_KEY = 'westtech_supabase_session';

  function getSession() {
    try {
      return JSON.parse(localStorage.getItem(TOKEN_KEY) || 'null');
    } catch {
      return null;
    }
  }

  function saveSession(session) {
    if (session) localStorage.setItem(TOKEN_KEY, JSON.stringify(session));
    else localStorage.removeItem(TOKEN_KEY);
  }

  function headers(useAuth = false) {
    const anonKey = cfg().SUPABASE_ANON_KEY || '';
    const h = {
      apikey: anonKey,
      'Content-Type': 'application/json'
    };
    const sess = getSession();
    // Chaves novas `sb_publishable_...` NÃO vão no header Authorization Bearer.
    // Só enviamos Bearer com um JWT real (sessão de utilizador ou chave legacy `eyJ...`).
    if (useAuth && sess?.access_token) {
      h.Authorization = `Bearer ${sess.access_token}`;
    } else if (anonKey.startsWith('eyJ')) {
      h.Authorization = `Bearer ${anonKey}`;
    }
    return h;
  }

  async function rest(path, options = {}) {
    const res = await fetch(`${cfg().SUPABASE_URL}/rest/v1/${path}`, {
      ...options,
      headers: { ...headers(Boolean(options.useAuth)), ...(options.headers || {}) }
    });
    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Supabase REST ${res.status}: ${errText}`);
    }
    const text = await res.text();
    return text ? JSON.parse(text) : null;
  }

  async function callFunction(name, payload = {}, useAuth = false) {
    const res = await fetch(`${cfg().SUPABASE_URL}/functions/v1/${name}`, {
      method: 'POST',
      headers: headers(useAuth),
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || `Erro na função ${name}`);
    return data;
  }

  // --- Mapeamento entre nomes snake_case (Postgres) e camelCase (Frontend) ---
  function mapSettingsFromDb(row) {
    if (!row) return null;
    return {
      siteName: row.site_name,
      channelName: row.channel_name,
      channelHandle: row.channel_handle,
      channelUrl: row.channel_url,
      announcementTag: row.announcement_tag,
      announcementText: row.announcement_text,
      heroKicker: row.hero_kicker,
      heroTitle: row.hero_title,
      heroSubtitle: row.hero_subtitle,
      subscribersCount: Number(row.subscribers_count || 0),
      monthlyReaders: Number(row.monthly_readers || 0)
    };
  }

  function mapArticleFromDb(row) {
    return {
      id: row.id,
      slug: row.slug,
      title: row.title,
      category: row.category,
      excerpt: row.excerpt,
      content: row.content,
      image: row.image_url,
      date: row.published_at,
      readTime: row.read_time,
      author: row.author,
      views: Number(row.views || 0),
      likes: Number(row.likes || 0),
      featured: Boolean(row.featured),
      youtubeUrl: row.youtube_url,
      linkedDownloadId: row.linked_download_id
    };
  }

  function mapDownloadFromDb(row) {
    return {
      id: row.id,
      title: row.title,
      category: row.category,
      description: row.description,
      isPremium: Boolean(row.is_premium),
      priceUsd: Number(row.price_usd || 0),
      priceAoa: Number(row.price_aoa || 0),
      priceBrl: Number(row.price_brl || 0),
      version: row.version,
      size: row.size_label,
      format: row.format_label,
      storagePath: row.storage_path,
      fileName: row.file_name,
      downloadsCount: Number(row.downloads_count || 0)
    };
  }

  function mapNotificationFromDb(row) {
    return {
      id: row.id,
      title: row.title,
      body: row.body,
      time: row.created_at ? new Date(row.created_at).toLocaleDateString('pt-PT') : 'Recente',
      unread: true,
      targetView: row.target_view,
      targetArticleId: row.target_article_id
    };
  }

  // --- Autenticação real Admin (Supabase Auth JWT) ---
  async function signInAdmin(email, password) {
    const res = await fetch(`${cfg().SUPABASE_URL}/auth/v1/token?grant_type=password`, {
      method: 'POST',
      headers: { apikey: cfg().SUPABASE_ANON_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error_description || data.msg || 'Credenciais inválidas.');
    const role = data.user?.app_metadata?.role;
    if (role !== 'admin') {
      throw new Error('Esta conta não tem permissão de Administrador (app_metadata.role = "admin").');
    }
    saveSession({ access_token: data.access_token, user: data.user });
    return data;
  }

  async function signOutAdmin() {
    saveSession(null);
  }

  // --- Leitura pública ---
  async function fetchAllPublicData() {
    const [settingsRows, articles, downloads, notifications] = await Promise.all([
      rest('site_settings?id=eq.1&select=*'),
      rest('articles?select=*&order=published_at.desc'),
      rest('downloads?select=*&order=created_at.desc'),
      rest('notifications?select=*&order=created_at.desc&limit=20')
    ]);
    return {
      settings: mapSettingsFromDb(settingsRows?.[0] || null),
      articles: (articles || []).map(mapArticleFromDb),
      downloads: (downloads || []).map(mapDownloadFromDb),
      notifications: (notifications || []).map(mapNotificationFromDb)
    };
  }

  // --- Admin CRUD real ---
  async function upsertArticle(art, isUpdate = false) {
    const slug = (art.slug || art.title)
      .toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + (isUpdate ? '' : '-' + Date.now().toString().slice(-4));

    const body = {
      title: art.title,
      category: art.category,
      excerpt: art.excerpt,
      content: art.content,
      image_url: art.image,
      read_time: art.readTime,
      author: art.author || 'Dionywest',
      featured: Boolean(art.featured),
      youtube_url: art.youtubeUrl || null,
      published_at: art.date || new Date().toISOString().slice(0, 10)
    };

    if (isUpdate && /^[0-9a-f-]{36}$/i.test(art.id)) {
      const rows = await rest(`articles?id=eq.${encodeURIComponent(art.id)}`, {
        method: 'PATCH',
        useAuth: true,
        headers: { Prefer: 'return=representation' },
        body: JSON.stringify(body)
      });
      return rows?.[0] ? mapArticleFromDb(rows[0]) : null;
    }

    body.slug = slug;
    const rows = await rest('articles', {
      method: 'POST',
      useAuth: true,
      headers: { Prefer: 'return=representation' },
      body: JSON.stringify(body)
    });
    return rows?.[0] ? mapArticleFromDb(rows[0]) : null;
  }

  async function deleteArticle(id) {
    if (!/^[0-9a-f-]{36}$/i.test(id)) return;
    await rest(`articles?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE', useAuth: true });
  }

  async function upsertDownload(item, isUpdate = false) {
    const body = {
      title: item.title,
      category: item.category,
      description: item.description,
      is_premium: Boolean(item.isPremium),
      price_usd: Number(item.priceUsd || 0),
      price_aoa: Number(item.priceAoa || 0),
      price_brl: Number(item.priceBrl || 0),
      version: item.version || 'v1.0',
      size_label: item.size || '2.0 MB',
      format_label: item.format || (item.isPremium ? 'PACK PRO' : 'PACK'),
      file_name: item.fileName || 'recurso.txt'
    };

    if (isUpdate && /^[0-9a-f-]{36}$/i.test(item.id)) {
      const rows = await rest(`downloads?id=eq.${encodeURIComponent(item.id)}`, {
        method: 'PATCH',
        useAuth: true,
        headers: { Prefer: 'return=representation' },
        body: JSON.stringify(body)
      });
      return rows?.[0] ? mapDownloadFromDb(rows[0]) : null;
    }

    const rows = await rest('downloads', {
      method: 'POST',
      useAuth: true,
      headers: { Prefer: 'return=representation' },
      body: JSON.stringify(body)
    });
    return rows?.[0] ? mapDownloadFromDb(rows[0]) : null;
  }

  async function deleteDownload(id) {
    if (!/^[0-9a-f-]{36}$/i.test(id)) return;
    await rest(`downloads?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE', useAuth: true });
  }

  async function updateSettings(settings) {
    await rest('site_settings?id=eq.1', {
      method: 'PATCH',
      useAuth: true,
      body: JSON.stringify({
        announcement_tag: settings.announcementTag,
        announcement_text: settings.announcementText,
        channel_url: settings.channelUrl,
        hero_kicker: settings.heroKicker,
        hero_title: settings.heroTitle,
        hero_subtitle: settings.heroSubtitle,
        updated_at: new Date().toISOString()
      })
    });
  }

  async function createNotification(title, body, targetView = 'home') {
    await rest('notifications', {
      method: 'POST',
      useAuth: true,
      body: JSON.stringify({ title, body, target_view: targetView })
    });
  }

  // --- Registar subscrição Web Push real via Service Worker ---
  async function subscribeBrowserPush() {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
      throw new Error('Este navegador não suporta Web Push em background.');
    }
    const vapidKey = cfg().VAPID_PUBLIC_KEY;
    if (!vapidKey) throw new Error('VAPID_PUBLIC_KEY ainda não configurada em js/config.js.');

    const reg = await navigator.serviceWorker.register('sw.js');
    await navigator.serviceWorker.ready;

    const sub = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(vapidKey)
    });

    const json = sub.toJSON();
    await rest('push_subscriptions', {
      method: 'POST',
      headers: { Prefer: 'resolution=merge-duplicates' },
      body: JSON.stringify({
        endpoint: json.endpoint,
        p256dh: json.keys.p256dh,
        auth: json.keys.auth
      })
    });
    return true;
  }

  function urlBase64ToUint8Array(base64String) {
    const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
    const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
    const raw = window.atob(base64);
    return Uint8Array.from([...raw].map(c => c.charCodeAt(0)));
  }

  async function createCheckout({ downloadId, provider, currency, email, phone }) {
    return callFunction('create-checkout', { downloadId, provider, currency, email, phone }, false);
  }

  async function broadcastPush({ title, body, url = '/' }) {
    return callFunction('send-push', { title, body, url }, true);
  }

  return {
    isEnabled: enabled,
    getSession,
    signInAdmin,
    signOutAdmin,
    fetchAllPublicData,
    upsertArticle,
    deleteArticle,
    upsertDownload,
    deleteDownload,
    updateSettings,
    createNotification,
    rest,
    subscribeBrowserPush,
    createCheckout,
    broadcastPush
  };
})();
