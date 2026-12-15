# Segurança

- Nenhum segredo fica neste repositório. A chave publicável do Supabase em `js/config.js` é pública por natureza; os dados são protegidos por RLS no banco.
- Chaves secretas (secret/service_role, senha do banco, SMTP, chaves de API) ficam só nos segredos do Supabase.
- Encontrou um problema de segurança? Abra um aviso privado em Security > Report a vulnerability, não uma issue pública.
