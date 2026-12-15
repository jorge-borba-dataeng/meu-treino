# Meu Treino

App de treino, dieta e academias perto de você. Funciona no celular como app instalado (PWA), abre sem internet e guarda os dados no próprio aparelho. Nas próximas fases ganha login por e-mail, banco no Supabase e a conexão com o Claude de cada pessoa.

## O que tem nesta versão

Fase 2 (login e nuvem):
- Entrar com o e-mail e um código, sem senha. Qualquer pessoa cria a conta assim.
- Treinos, pesos, cargas, dieta e histórico salvos na conta e iguais em todos os aparelhos.
- Sem login, tudo continua funcionando só no aparelho.

Fase 1:

- Instala na tela inicial do Android (e do iPhone, pelo menu Compartilhar).
- Abre sem internet: o service worker guarda o app, as fontes e a lista de academias.
- Academias perto de você pelo GPS do celular, ou pelo bairro escolhido na lista.
- Backup: exportar e importar todos os perfis, planos e histórico num arquivo JSON (aba Perfil).
- Aviso quando há versão nova do app, com botão para atualizar.
- Fontes servidas pelo próprio app (sem Google Fonts), e uma política de segurança (CSP) que só deixa o app carregar arquivos dele mesmo.

## Estrutura

```
index.html, manifest.webmanifest, sw.js   app e instalação
css/  js/  fonts/  icons/  data/           o que vai para o site
js/cloud.js                                sincronização com o Supabase
vendor/                                    supabase-js (MIT), copiado sem CDN
supabase/migrations/                       banco
supabase/functions/mcp/                    servidor MCP para o Claude de cada pessoa
oauth/consent.html, js/consent.js          página onde a pessoa autoriza o Claude dela
docs/                                      desenho das fases 2 e 3
.github/workflows/pages.yml                publica no GitHub Pages a cada push na main
```

## Testar no computador

```
python3 -m http.server 8080
```

Depois abra http://localhost:8080. O service worker funciona em localhost e em HTTPS.

## Publicar no GitHub Pages

1. Crie o repositório `meu-treino` (público) na sua conta do GitHub.
2. Suba estes arquivos na branch `main`.
3. Em Settings > Pages, escolha "GitHub Actions" como origem.
4. O endereço fica `https://<seu-usuario>.github.io/meu-treino/`.

A cada publicação, troque `VERSION` no `sw.js` para os celulares receberem a versão nova.

## Segurança com o repositório público

- O código pode ser público; os dados não estão nele. Na fase 1, tudo fica no celular de cada pessoa.
- Nas fases 2 e 3, a chave `anon` do Supabase vai no app e é pública de propósito. Quem protege os dados é o RLS: cada pessoa só lê e grava as próprias linhas (veja `supabase/migrations`).
- Segredos (service role, SMTP, chave de cifra, chaves de API) ficam só nos segredos do Supabase. Nunca em arquivo do repositório nem no navegador.
- Cadastro aberto ligado: quem digitar o e-mail recebe o código e cria a conta. Cada conta só vê os próprios dados (RLS).
- Ligue o "Secret scanning" e o "Push protection" do GitHub no repositório.
- Backups exportados (`*backup*.json`) estão no `.gitignore` para não subirem por engano.

## Contas que você precisa criar

| Conta | Para quê | Quando |
|---|---|---|
| GitHub (repositório `meu-treino` público) | Hospedar o app no GitHub Pages, grátis | Fase 1 |
| Supabase (plano Free) | Login por e-mail, banco e servidor MCP | Fase 2 |
| Provedor de e-mail (Resend ou Brevo, plano grátis) | Mandar o código de login; o e-mail embutido do Supabase só manda 2 por hora | Fase 2 |
| Anthropic Console | Só se quiser o chat do Claude dentro do app com chave própria; para conectar o Claude pelo MCP não precisa | Opcional |

Fontes Barlow e Barlow Condensed: SIL Open Font License 1.1 (`fonts/OFL-LICENSE.txt`).
