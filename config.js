/* ==========================================================================
   west /tech — Configuração de Produção (Supabase + Push + Pagamentos)
   ATENÇÃO DE SEGURANÇA:
   - Apenas a URL pública e a chave PUBLISHABLE ficam neste ficheiro.
   - NUNCA coloques a chave `sb_secret_...` ou `service_role` no frontend!
   ========================================================================== */

window.WESTTECH_CONFIG = {
  // Muda para true assim que executares supabase/schema.sql no SQL Editor
  // e criares o teu utilizador Admin com { "role": "admin" } em App Metadata.
  USE_SUPABASE: false,

  // Painel Supabase -> Project Settings -> API
  SUPABASE_URL: 'https://efpzzieyfkoyuhlhoivi.supabase.co',
  SUPABASE_ANON_KEY: 'sb_publishable_mXYKkDeul9m_A9sEiz9ctw_LjnW9ivV',

  // Chave pública VAPID para notificações Web Push reais (opcional até ativares push)
  // Gera com: npx web-push generate-vapid-keys
  VAPID_PUBLIC_KEY: '',

  // Sugestão de email no formulário de login (nunca coloques senha aqui!)
  ADMIN_EMAIL_HINT: 'admin@westtech.ao'
};
