/* Configuração pública do Supabase (fase 2). A publishable key é pública por natureza:
   quem protege os dados é o RLS do banco. Segredos nunca entram neste arquivo. */
window.MT_CONFIG = {
  SUPABASE_URL: 'https://ofdavkuuufmqrrnarnjq.supabase.co',
  SUPABASE_ANON_KEY: 'sb_publishable_HLhNbg1FfxG-IzPMkMYEtw_BHO_XhDB',
  // CAPTCHA do login: 'hcaptcha' ou 'turnstile'. A site key é pública; a secret key fica só no Supabase.
  // Site key vazia = sem CAPTCHA. Ligue o CAPTCHA no Supabase só depois de publicar com a site key preenchida.
  CAPTCHA_PROVIDER: 'turnstile',
  CAPTCHA_SITE_KEY: '0x4AAAAAAGxRmlIFE5KNDKb5',
  // Código público do Muse (Meta), que não se registra sozinho. Só aceita o retorno da Meta.
  MUSE_CLIENT_ID: 'c9876ad5-d714-4fe4-8c0f-e410abf798a0'
};
