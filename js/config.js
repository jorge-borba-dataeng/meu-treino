/* Configuração pública do Supabase (fase 2). A publishable key é pública por natureza:
   quem protege os dados é o RLS do banco. Segredos nunca entram neste arquivo. */
window.MT_CONFIG = {
  SUPABASE_URL: 'https://ofdavkuuufmqrrnarnjq.supabase.co',
  SUPABASE_ANON_KEY: 'sb_publishable_HLhNbg1FfxG-IzPMkMYEtw_BHO_XhDB',
  // Cloudflare Turnstile (CAPTCHA do login). A site key é pública; a secret key fica só no Supabase.
  // Vazio = sem CAPTCHA. Ligue o CAPTCHA no Supabase só depois de publicar com a site key preenchida.
  TURNSTILE_SITE_KEY: ''
};
