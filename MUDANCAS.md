# Mudanças em relação ao site atual

Quem for recolocar o site no WordPress vai se guiar por esta lista. Registre tudo, principalmente páginas, campos de formulário e endereços.

| Data | Página | O que mudou | Arquivos | Muda algo no WordPress? (campo, endereço, menu, imagem nova) |
|---|---|---|---|---|
| 22/12/2026 | Todas | Site reescrito em HTML, CSS e JS, com o mesmo visual | todos | Não |
| 22/12/2026 | Nenhuma (só organização) | Ferramenta que confere o site em 390, 820 e 1440 px | `ferramentas/conferir.mjs`, `CLAUDE.md` | Não |
| 23/12/2026 | Home, Atuação, Produtos e notícias | Fim da rolagem lateral no celular e no tablet (faixa de certificações e links compridos nas notícias) | `css/blocos/comuns.css`, `css/blocos/noticia.css` | Não |
| 23/12/2026 | Contato, Denúncias e Carreiras | Ao enviar com um campo faltando, o campo e o aviso não ficam mais escondidos atrás do menu | `css/08-formularios.css` | Não (campos e textos iguais) |
| 23/12/2026 | Notícias | Links dentro do texto passam de rosa para o verde da Ciamed (verde-escuro ao passar o mouse) | `css/blocos/noticia.css` | Não |
| 23/12/2026 | Todas as páginas internas, menos a de cada notícia, que já tinha | O título do topo passa a ser o título principal (H1) para o Google e leitores de tela; texto e visual iguais | `index.html` das 19 páginas (Atuação, Empresa, Produtos, Inovação, Parceiros, Compliance, Contato, Denúncias, Carreiras e as 10 da lista de notícias) | Sim: no bloco do título do topo, trocar a tag de H2 para H1 |
| 23/12/2026 | Linha do tempo (nova) e menu de todas | Página nova com os marcos da empresa e item "Linha do tempo" no menu A Empresa | `linha-do-tempo/index.html`, `css/blocos/linha-do-tempo.css`, `js/linha-do-tempo.js`, `js/traducoes.js`, `partes/cabecalho.html` | Sim: criar a página `/linha-do-tempo/`, incluir o item no menu (computador e celular) e levar o CSS, o JS e as traduções |
| 23/12/2026 | Linha do tempo | Mais espaço entre os cartões | `css/blocos/linha-do-tempo.css` | Não |
| 23/12/2026 | Menu de todas as páginas | Menu reorganizado em Quem somos, Como atuamos, Produtos, Notícias, Atendimento e Área de acesso. Compliance passa para Quem somos; Contato e Trabalhe Conosco, para Atendimento; Área do Cliente entra em Área de acesso; Colaboradores deixa de ser um submenu. A setinha não some mais ao trocar o idioma | `partes/cabecalho.html`, `js/traducoes.js`, `css/09-ajustes.css` | Sim: refazer o menu nessa ordem, no computador e no celular. Nenhum endereço muda |
