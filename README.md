# Meu Treino

App de academia para o celular: treino, dieta, água, histórico e academias perto de você. Funciona como app instalado (PWA), abre sem internet, salva tudo na conta da pessoa e deixa cada um conectar o próprio assistente de IA para montar treino e dieta.

Endereço: https://jorge-borba-dataeng.github.io/meu-treino/

## O que o app faz

- **Entrar sem senha:** a pessoa digita o e-mail, passa pelo CAPTCHA e recebe um código de 6 dígitos. No primeiro acesso preenche nome, idade, peso, altura, objetivo e onde treina.
- **Treino:** plano por dias (A, B, C...), montado no app ou pela IA da pessoa. Catálogo com 479 exercícios (126 principais, que o app usa para montar treinos, e 353 extras para buscar, trocar e ver nas Variações), incluindo cardio, cada um com o bonequinho sempre em movimento. A lista de extras foi inspirada no [free-exercise-db](https://github.com/yuhonas/free-exercise-db) (domínio público); nomes e dicas foram escritos em português para o app. Durante o treino registra séries, cargas e descanso, guarda uma nota por exercício (banco, assento, pegada) e tem calculadora de anilhas por lado com séries de aquecimento. Mostra o que foi feito da última vez em cada série, deixa corrigir uma série já marcada, pergunta como foi (leve, na medida ou pesada) para sugerir a próxima carga e, no fim, compara com o último treino igual. A ordem dos exercícios muda arrastando, e a tela "Todos os exercícios" deixa explorar o catálogo tocando num músculo.
- **Histórico:** sessões feitas, volume da semana, sequência de semanas, maior carga e músculos trabalhados. O banco guarda os 3 últimos planos montados.
- **Evolução e recordes:** gráfico da carga de cada exercício e aviso de "Novo recorde" na hora da série.
- **Calendário:** dias treinados no mês, com o que foi feito em cada um.
- **Medidas e fotos do corpo:** braço, cintura e outras medidas, e fotos para comparar lado a lado. Ficam só no celular (ver Privacidade).
- **Resumo do mês:** imagem com treinos, horas, séries, quilos e recordes do mês, feita no próprio celular para compartilhar.
- **Lembrete de treino:** aviso no celular nos dias e hora escolhidos (web push do navegador, gratuito). Não toca se a pessoa já treinou nas últimas 14 horas.
- **Dieta:** plano de refeições automático pelo perfil, ou montado pela IA. Controle de água com o valor do toque ajustável (0 a 2000 ml) e campo para um valor personalizado. Repete uma refeição do dia anterior com um toque.
- **Academias perto de você:** mapa de verdade com a localização do celular, lista da mais perto para a mais longe e horário de funcionamento quando o mapa aberto tem essa informação ("Aberta agora · fecha às 22:00"). Mostra quais aceitam Wellhub quando há confirmação. A lista da Grande Florianópolis (340 academias, com telefone, redes e site quando existem) vem guardada no app: abre sem internet e tem busca por nome, rua ou cidade.
- **Conectar a sua IA:** cada pessoa liga o próprio assistente (Claude, ChatGPT, Perplexity, Le Chat ou Muse) ao app por um conector MCP. A aba IA tem o passo a passo de cada um.
- **Backup:** exportar e importar os dados num arquivo JSON (aba Perfil).
- **Treino que volta de onde parou:** cada série fica salva no celular na hora. Se o sistema fechar o app no meio do treino, ele abre de novo no mesmo exercício, com o descanso contando. Depois de 4 horas parado, pergunta se quer continuar ou encerrar e salvar.
- **Sem internet:** o service worker guarda o app e tudo é salvo primeiro no celular. As mudanças ficam numa fila e vão para a nuvem quando a conexão volta; a nuvem não passa por cima do que ainda está na fila. O aviso de versão nova tem botão para atualizar.

## Privacidade

- **Localização:** fica só no aparelho da pessoa, para ela ver o mapa. Não é gravada no banco, nem em log, nem no backup. Para buscar academias, o app manda só a região arredondada (cerca de 1 km) para a função `academias`, que repassa a consulta ao OpenStreetMap e devolve a lista sem guardar nada.
- **Dados de cada pessoa:** treinos, dieta, peso e histórico ficam na conta dela. O RLS do banco garante que cada conta só lê e grava as próprias linhas.
- **Medidas e fotos do corpo:** nunca saem do celular. As medidas ficam no `localStorage` e as fotos no IndexedDB, reduzidas e sem os dados escondidos do arquivo original (como o local onde foi tirada). O backup leva as medidas, não as fotos. Se o app for desinstalado, elas se perdem.
- **Lembrete:** o banco guarda só o endereço de push do aparelho e as horas de aviso já convertidas para UTC. Nenhum fuso, localização ou texto vai junto, e o aviso chega vazio; quem escreve a frase é o próprio app. A chave privada VAPID é gerada e fica só no banco, numa tabela sem acesso pelo app.
- **IA conectada:** o assistente só entra depois que a pessoa faz login e toca em Permitir na página do app. Ele usa o token da própria pessoa, então também só vê os dados dela.

## Como funciona

| Parte | O que faz |
|---|---|
| GitHub Pages | Hospeda o app (HTML, CSS e JavaScript, sem build) |
| Supabase Auth | Login por código de e-mail, CAPTCHA do Cloudflare Turnstile e servidor OAuth para as IAs |
| Supabase Postgres | Perfis, planos, sessões e dieta, com RLS em todas as tabelas. Guarda os 100 treinos mais recentes de cada perfil |
| Função `mcp` | Servidor MCP: as ferramentas que a IA da pessoa usa |
| Função `academias` | Busca academias no OpenStreetMap (Overpass), só para quem está logado |
| OpenStreetMap | Imagens do mapa e dados das academias, grátis e sem chave |

### Ferramentas do conector MCP

`listar_perfis`, `ver_perfil`, `ver_treino_atual`, `ultimos_treinos`, `sessoes_recentes`, `listar_exercicios`, `salvar_treino`, `ver_dieta`, `salvar_dieta`.

Endereço do conector: `https://<projeto>.supabase.co/functions/v1/mcp`. O Claude e outros assistentes se registram sozinhos (registro dinâmico de OAuth). O Muse não faz isso, então usa um código público fixo (`MUSE_CLIENT_ID` em `js/config.js`), que só aceita devolver para o endereço da Meta.

## Estrutura

```
index.html, manifest.webmanifest, sw.js   app, instalação e cache offline
css/app.css                               visual
js/app.js                                 telas e lógica do app
js/fig.js                                 bonequinhos animados: esqueleto em 3D, câmera e desenho (canvas)
js/figs.js                                o movimento de cada exercício (um bonequinho para cada um)
js/icons.js                               ícones em SVG
js/corpo.js                               medidas e fotos, só no aparelho
js/theme.js                               tema claro, escuro ou automático
js/cloud.js                               sincronização com o Supabase
js/config.js                              valores públicos (URL, chave publicável, CAPTCHA, Muse)
js/pwa.js                                 instalação e aviso de versão nova
oauth/consent.html, js/consent.js         página onde a pessoa autoriza a IA dela
data/gyms.json                            academias salvas com a informação do Wellhub
data/academias.json                       mais academias e os contatos (Overture Maps), prontos para usar sem internet
data/academias-licenca.txt                fontes e licenças desse arquivo
fonts/  icons/                            fontes e ícones servidos pelo próprio app
vendor/supabase.js                        supabase-js (MIT)
vendor/leaflet/                           Leaflet 1.9.4 (BSD-2), o mapa
supabase/migrations/                      banco
supabase/functions/mcp/                   servidor MCP
supabase/functions/academias/             busca de academias
supabase/functions/lembrete/              lembrete de treino (web push)
supabase/functions/_shared/               catálogo de exercícios usado pelo MCP
data/exercicios-extra/                    lista dos exercícios extras (gerar com scripts/gerar-ex-extra.js)
docs/                                     desenho das fases 2 e 3
.github/workflows/pages.yml               publica no GitHub Pages a cada push na main
```

## Testar no computador

```
python3 -m http.server 8080
```

Depois abra http://localhost:8080. O service worker funciona em localhost e em HTTPS. O login e a busca de academias usam o Supabase de verdade.

## Bonequinhos dos exercícios

Cada exercício do catálogo tem o próprio movimento em `js/figs.js`, com o mesmo `id`. O começo do arquivo explica o formato. Depois de criar ou mudar um exercício, rode:

```
node scripts/conferir-bonecos.js
```

O script confere todos quadro a quadro: juntas dobrando para o lado certo, ossos sempre do mesmo tamanho, nada pulando nem atravessando o chão, e nenhum exercício com o desenho de outro. A publicação só segue se ele passar. Ele não substitui olhar: uma posição estranha, mas possível, passa.

## Publicar

- Cada push na `main` publica o app pelo GitHub Actions.
- A cada publicação, troque `VERSION` no `sw.js` para os celulares receberem a versão nova.
- Migrações e funções do Supabase são aplicadas à parte (`supabase db push` e `supabase functions deploy`). As funções `mcp`, `academias` e `lembrete` rodam com `verify_jwt = false` porque conferem o login elas mesmas.

## Segurança com o repositório público

- O código é público; os dados não estão nele.
- A URL do Supabase, a chave publicável, a site key do Turnstile e o código do Muse são públicos de propósito. Quem protege os dados é o RLS.
- Segredos (service role, senha do banco, SMTP, secret do CAPTCHA, chaves de API) ficam só no painel do Supabase. Nunca em arquivo do repositório nem no navegador.
- A política de segurança (CSP) só deixa o app carregar arquivos dele mesmo, falar com o Supabase do app e mostrar as imagens do mapa do OpenStreetMap.
- Backups exportados (`*backup*.json`) estão no `.gitignore` para não subirem por engano.
- Deixe ligados o "Secret scanning" e o "Push protection" do GitHub.

## Licenças e créditos

- Mapa e horários das academias: © colaboradores do OpenStreetMap, licença ODbL. Chegam direto no celular e não são misturados com o arquivo abaixo.
- Lista e contatos das academias (`data/academias.json`): Overture Maps Foundation, versão 2026-12-16.0, com dados de Meta, Microsoft (CDLA Permissive 2.0), Foursquare (Apache 2.0) e AllThePlaces (CC0). Textos em `data/academias-licenca.txt`.
- Leaflet: BSD-2 (`vendor/leaflet/LICENSE.txt`).
- supabase-js: MIT (`vendor/supabase-LICENSE.txt`).
- Fonte Archivo, em recortes com os nomes MT Text, MT Wide e MT Num: SIL Open Font License 1.1 (`fonts/OFL-LICENSE.txt`).
- Ícones Phosphor: MIT (`vendor/phosphor-LICENSE.txt`).
