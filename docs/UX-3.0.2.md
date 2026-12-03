# MindFlow 3.0.2: seus hábitos na ordem certa

## Direção

A 3.0.2 é uma versão de ajustes para o uso diário. O ponto de partida foi um pedido simples: escolher qual hábito vem primeiro. A partir dele, a versão também reduz cliques em tarefas comuns e deixa as atualizações do app mais visíveis.

## Mudanças

| Área | Mudança | Por que importa |
| --- | --- | --- |
| Hábitos | Alça ⠿ em "Editar hábitos" para arrastar cada hábito até a posição desejada; ↑/↓ sobre a alça fazem o mesmo pelo teclado | A ordem do check do dia passa a seguir a rotina real da pessoa |
| Hábitos | Arquivados agrupados no fim da lista; hábitos nunca marcados podem ser excluídos | Erros de digitação não ficam para sempre, e o histórico real nunca é apagado |
| Hábitos | Depois de "+ Adicionar", o foco volta ao campo de novo hábito | Cadastrar vários hábitos seguidos sem usar o mouse |
| Busca (Ctrl+K) | Além das páginas, encontra tarefas, notas, estudos e hábitos, e oferece ações rápidas (nova tarefa, capturar, foco, gasto, entrada, tema, backup); setas ↑/↓ navegam | Chegar ao que se procura sem lembrar em qual tela está |
| Atualizações | Aviso em qualquer tela quando uma nova versão terminou de baixar, com "Reiniciar e atualizar" ou "Lembrar depois" | Antes, o aviso só aparecia em Personalizar |
| Atualizações | Janela "Novidades" na primeira abertura de cada versão; também acessível em Personalizar | A pessoa sabe o que mudou sem ler o GitHub |
| Desktop | A janela lembra tamanho, posição e se estava maximizada | O app abre como foi deixado; posições em monitores desconectados são descartadas |
| Visual | Cabeçalho da busca rápida com o campo e o botão de fechar na mesma linha | Corrige um desalinhamento herdado da 3.0.1 |

## Regras de funcionamento

- A ordem dos hábitos é a ordem da lista `habitDefinitions` já existente. Não há campo novo nos dados, e backups antigos continuam compatíveis.
- Só hábitos ativos podem ser reordenados. Arquivar e reativar não altera a posição do hábito na lista.
- "Excluir" só aparece para hábitos sem nenhuma marcação em nenhum dia, nem mesmo desmarcada. Qualquer hábito com histórico continua podendo ser apenas arquivado.
- A busca considera registros a partir de duas letras e ignora acentos e maiúsculas.
- As novidades não aparecem para quem ainda está no primeiro acesso; a versão vista fica em `settings.lastSeenVersion`.
- O estado da janela fica em `%APPDATA%\MindFlow\window-state.json`, fora dos dados pessoais.

## Verificação realizada

- `npm.cmd run check` aprovado.
- `npm.cmd test` aprovado com 53 testes, incluindo ordem dos hábitos, exclusão segura, busca, decisão das novidades, restauração da janela e versão igual à do `package.json`.
- Smoke test do Electron com dados isolados: janela principal, mini timer e atualizador.
- Teste de interface no Electron com dados fictícios e isolados: arrastar e soltar, reordenar pelo teclado, ordem refletida na tela Hoje e gravada no arquivo, busca por texto sem acento, navegação por setas abrindo a tarefa, aviso de atualização e janela de novidades, sem erros no console.
