# Site da Ciamed — regras do projeto

Site em **HTML, CSS e JavaScript puros**, sem WordPress e sem etapa de build. Foi reescrito a partir do site atual (teste.ciamed.com.br) em 22/12/2026, com o mesmo visual.
O objetivo é **corrigir e melhorar o site** com os pedidos da diretoria, partindo deste visual. No fim, o Leo gera um zip e outra sessão do Claude recoloca tudo no WordPress. Por isso a organização abaixo precisa ser mantida.

Leo é da TI da Ciamed. Explique em português simples, em partes curtas, e revise o código antes de entregar.

## Ver o site
- **VS Code + Live Server:** abra a pasta do projeto e clique em "Go Live". Não abra os arquivos com dois cliques.
- **GitHub Pages:** Settings > Pages > Deploy from a branch > `main` / `(root)`.

## Onde fica cada coisa
| Quero mudar | Arquivo |
|---|---|
| Home | `index.html` |
| Outra página | `<página>/index.html` (atuacao, empresa, produtos, inovacao, parceiros, compliance, contato, denuncias, carreiras, linha-do-tempo) |
| Notícias | `noticias/index.html` (lista), `noticias/2/`... (outras páginas da lista), `noticias/<nome>/index.html` (cada notícia) |
| **Cabeçalho, menu e rodapé** | `partes/cabecalho.html` e `partes/rodape.html`; depois rode `node ferramentas/partes.mjs`, que copia para todas as páginas |
| Cores e fontes do site todo | `css/02-variaveis.css` e o começo de `css/03-tema.css` |
| Estilo de uma página só | `css/blocos/<página>.css` |
| Estilo repetido em várias | `css/blocos/comuns.css` |
| Ajustes de menu, celular, pop-up, carrossel no celular | `css/09-ajustes.css` (carrega por último e vence os outros) |
| Capa: vídeo e palavras | `js/capa-video.js`, `js/capa-palavras.js` (movimento), `js/capa-desenho.js` (desenho das letras) |
| Carrossel "Descubra" | `js/descubra.js`, `js/carrossel-celular.js`, `css/07-descubra.css` |
| Destaque de notícias da home | `js/destaques.js` |
| Mapa e lista de unidades | HTML em `index.html` e `empresa/index.html`; ligação entre os dois em `js/mapa.js` |
| Linha do tempo (marcos da empresa) | `linha-do-tempo/index.html` (um `<li class="marco">` por marco), `css/blocos/linha-do-tempo.css`, `js/linha-do-tempo.js`; textos EN e ES em `js/traducoes.js` |
| Animação ao rolar | `js/animacoes.js` |
| Formulários e pop-up da Ouvidoria | `js/formularios.js`, `js/ouvidoria.js`, `css/08-formularios.css` |
| Idiomas | `js/idiomas.js` (bandeiras) e `js/traducoes.js` (textos revisados) |
| Google Tag Manager e chat | `js/config.js` e `js/servicos.js`; só ligam em ciamed.com.br |

## Regras
1. **Caminhos sempre relativos** (`../css/...`, `../contato/`), nunca começando com `/`: o GitHub Pages publica dentro de uma subpasta. Em JS, use `window.CIAMED.raiz`.
2. Não edite o trecho entre `<!-- inicio:cabecalho -->` e `<!-- fim:cabecalho -->` (nem o do rodapé) dentro das páginas: ele é sobrescrito por `partes/`.
3. Conteúdo que se repete em mais de uma página (unidades na home e em Empresa; logos na home, Atuação, Produtos e Parceiros) deve ser mudado em todas.
4. Ao refazer um bloco, apague a regra de CSS antiga em vez de empilhar `!important`. As classes `caixa*` são a estrutura herdada; blocos novos podem usar HTML e CSS comuns, sem elas.
5. Nada de React, Tailwind ou outra ferramenta que exija build, sem o Leo pedir: o site volta para o WordPress, e HTML/CSS/JS puros voltam direto.

## Não pode quebrar
- **Endereços das páginas.** Se um nome de pasta mudar, registre em `MUDANCAS.md`, porque no WordPress vai precisar de redirecionamento.
- **Campos dos formulários:** mantenha os `name` atuais. Campo novo, retirado ou renomeado: registre em `MUDANCAS.md`. O envio aqui é só uma prévia; quem envia é o WordPress.
- **Textos do Jurídico:** Compliance, Denúncias e o aviso da Ouvidoria só mudam com aprovação.
- **Traduções:** se um texto em português mudar, atualize a chave dele (em minúsculas) e as versões EN e ES em `js/traducoes.js`.
- **IDs usados pelos scripts:** `header`, `menu`, `logo`, `mapaBR` e os que começam com `dc` e `dest`. Âncoras `#unidades` e `#cadeia-fria`.
- **`dados/mapa-wordpress.json`:** diz de onde veio cada página e cada imagem. Não apagar; serve para a volta.
- `noindex` nas páginas e `robots.txt`: ficam enquanto for prévia.

## Qualidade
- Conferir em 390, 820 e 1440 px, sem rolagem lateral e sem erro no console.
- `node ferramentas/conferir.mjs` faz essa conferência no site todo (ou só em algumas páginas: `node ferramentas/conferir.mjs contato home`). Precisa do Playwright, que já vem na sessão do Claude na nuvem; não é build e não vai para o WordPress. Menu, pop-up, formulários e foco do teclado continuam sendo testados à parte.
- WCAG 2.1 AA: contraste 4,5:1 em textos, foco do teclado visível, área de toque de 44 px, nome em botões só com ícone.
- Verde `#00b3b2` só em enfeites ou sobre fundo escuro; texto e botão sobre fundo claro usam `#007a79`.
- Toda animação respeita `prefers-reduced-motion`.
- Seguir o padrão visual do site; nada com "cara de IA".

## Entrega
- Uma melhoria por vez, com commit e uma linha em `MUDANCAS.md`.
- Commits sem assinatura do Claude: sem `Co-Authored-By`, sem link da sessão e com o Leo (`oleodias`) como autor.
- Nunca colocar no repositório senhas, dados pessoais ou envios de formulários.
- Quando o Leo pedir "gerar o zip de volta": rode `node ferramentas/partes.mjs`, confira links e console, deixe `MUDANCAS.md` completo e compacte o projeto inteiro (sem `.git`).
