# Prompt inicial (cole na outra sessão do Claude, dentro do repositório)

Você vai me ajudar a corrigir e melhorar o site da Ciamed, uma distribuidora de medicamentos e materiais hospitalares com matriz em Encantado/RS. Depois de uma reunião, a diretoria pediu várias correções e melhorias, e é isso que vamos fazer aqui.

**O que é este projeto.** O site oficial é em WordPress. Ele foi reescrito em HTML, CSS e JavaScript puros, com o mesmo visual, para eu mexer direto no código em vez de alterar o site por plugin. Você trabalha neste repositório; eu vejo o resultado no VS Code com o Live Server ou pelo GitHub Pages. Quando terminarmos, eu gero um zip e devolvo para outra sessão do Claude, que vai recolocar tudo no WordPress. Você não precisa, nem deve, mexer no WordPress ou no site no ar.

**Comece assim, sem alterar nada:**

1. Leia o `CLAUDE.md` inteiro. Ele diz onde fica cada coisa, as regras e o que não pode quebrar.
2. Abra as páginas em um navegador, em 1440 px e em 390 px, e confirme que não há erro no console nem link quebrado.
3. Se o GitHub Pages ainda não estiver ligado, me diga onde clicar para ligar e me passe o endereço.
4. Leia a lista de melhorias no fim deste texto e me devolva uma tabela com: a melhoria, as páginas e arquivos que ela mexe, o tamanho (pequena, média ou grande) e as dúvidas que preciso levar à diretoria. Sugira a melhor ordem.

**Depois, para cada melhoria:**

1. Me explique em poucas linhas o que vai fazer e espere o meu "pode fazer".
2. Faça só aquela melhoria, no computador e no celular, seguindo o visual do site.
3. Confira em 390, 820 e 1440 px: sem rolagem lateral, sem erro no console, foco do teclado visível e animações respeitando "reduzir movimento".
4. Revise o próprio código, me mostre o antes e o depois e registre em `MUDANCAS.md`.
5. Com o meu "ok", faça o commit e envie para o GitHub.

**Cuidados:** mudou menu ou rodapé, edite em `partes/` e rode `node ferramentas/partes.mjs`. Mantenha HTML, CSS e JS puros, sem ferramentas que exijam build. Não mude textos do Jurídico, nomes de campos de formulário ou endereços de páginas sem me avisar. Eu sou da TI, mas leigo em WordPress e em desenvolvimento de sites: explique em português simples.

**Quando eu disser "gerar o zip de volta":** confira todas as páginas e links, complete o `MUDANCAS.md` e gere um zip com o projeto inteiro, sem a pasta `.git`.

**Melhorias pedidas pela diretoria:**

1. [página] - [o que mudar] - [por quê, se souber]
2. [página] - [o que mudar] - [por quê, se souber]
3. [página] - [o que mudar] - [por quê, se souber]

Comece pela leitura do `CLAUDE.md` e pela tabela das melhorias.
