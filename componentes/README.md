# @colibri/react-components

Os componentes React dos admins Colibri, sobre o Colibri Design Kit, organizados em design atômico, e os utilitários que normalizam o que todo app repete (chamadas REST, login, carregamento, formulário, formatos). Cada produto monta as telas com o que está aqui e deixa no próprio repositório só o que tem regra de negócio dele (no Colibri Delivery, por exemplo, os horários, as faixas de entrega e o pedido ficam no `@delivery/ui`).

## Como usar

A react-lib é só esta lib: a pasta `componentes/` do repositório [react-lib](https://github.com/ColibriAgile/react-lib). Ela chega aos apps pelo **submódulo da react-lib**. A camada antiga (MUI e DevExtreme, em JavaScript) saiu da `main`: quem ainda precisa dela aponta o submódulo para a branch `legado-mui`, só para consulta, e migra para esta com a tabela de "Migrar de um app com a camada antiga".

**Não há tags, versões nem pacote no npm.** A versão que o app usa é o commit para onde o submódulo aponta. O que mudou fica no histórico de commits da pasta (`git log -- componentes`).

- **Atualizar um app:** suba o ponteiro do submódulo para a `main` mais nova (`git -C <submódulo> pull origin main`) e commite o novo apontamento no app. Se a atualização quebrar um comportamento, arruma-se na hora, na lib ou no app.
- **Apps com Vite e TypeScript** (tablet, totem e KDS, submódulo `_lib-react` na raiz): importe `@colibri/react-components`, com um alias no `vite.config` para `_lib-react/componentes/src/index.ts` e o mesmo caminho em `paths` do `tsconfig`. O `dedupe` do Vite e os `paths` de `react` e `react-dom` apontam para o `node_modules` do app, para haver um React só.
- **React:** 18.2 ou 19. Os campos e os botões aceitam `ref` por `forwardRef`, que funciona nas duas.
- **`QrCode`:** usa o pacote `qrcode-generator`, que o app instala se usar o componente. Os outros componentes só precisam do React.

## Motor do esquema de cores

`src/esquema/colibri-esquema.ts` é a única fonte do motor que deriva os tokens `--ct-*` das cores do lojista. Não depende do React e não sai pelo `index.ts`, para a tela do consumidor não levar os componentes junto:

```ts
import { aplicarEsquema, derivarEsquema } from '@colibri/react-components/src/esquema/colibri-esquema.ts';
```

- **Tablet e totem** importam o arquivo. Além do alias do Vite, o `tsconfig` precisa de `"@colibri/react-components/*"` em `paths`.
- **Menu** compila o arquivo com o Vite (`Menu/Menu.Frontend`, chamado pelo build do `Menu.Api`) e serve o `.js`. O arquivo só usa sintaxe de tipo que se apaga (`erasableSyntaxOnly`), sem `enum` nem `namespace`, e não importa outro arquivo: o gerador da grade o roda direto no Node.
- **As três sementes são obrigatórias e têm papel fixo.** Semente ausente lança erro com o nome dela. O produto que ainda guarda alguma vazia passa antes por `completarSementes`: marca vazia vira a `marcaAutomatica` da ação, a cor complementar dela (matiz a 180°) ou, quando as duas ficam parecidas, uma das duas cores do esquema padrão. Marca escolhida igual à ação fica como está.
- **Vidro guardado e marca nova:** `marcaSobreVidro` dá a `--ct-vidro-marca` sem medir o fundo de novo.

| Semente | Papel | Tokens que saem dela |
| --- | --- | --- |
| `ambiente` | Fundo, 60% | `--ct-bg`, `--ct-surface`, `--ct-surface-2`, `--ct-line`, `--ct-ink`, `--ct-ink-2`, `--ct-ink-3`, `--ct-disabled-ink` |
| `marca` | Marca, 30% | `--ct-band` e `--ct-on-band` (faixa grande e o texto sobre ela); `--ct-brand`, `--ct-on-brand` e `--ct-brand-ink` (selo e nome da loja) |
| `acao` | Ação, 10% | `--ct-action`, `--ct-on-action`, `--ct-action-pressed`, `--ct-action-ink`, `--ct-action-soft`, `--ct-action-line`, `--ct-focus` |

- **O preço usa `--ct-ink`**, que sai do fundo, nunca um token da marca.
- **`--ct-band` é a cor escolhida, tal qual**; a luminosidade só muda quando nem o texto claro nem o escuro têm 4,5:1 sobre ela. Para preenchimento pequeno, que precisa de 3:1 contra o fundo, use `--ct-brand`.
- **Sucesso, alerta e perigo** (`--ct-success`, `--ct-warning`, `--ct-danger` e os `-soft` e `-line`) são fixos por modo e não seguem as sementes.
- **Cores pela logo:** `sugerirPelaLogo(url)`, de `src/esquema/paleta-da-logo.ts`, lê a imagem no navegador e devolve as três sementes e a origem delas (`logo`, `uma-cor` ou `sem-cor`). É sugestão: mostre com o `LogoPalette` e grave só quando o lojista aceitar.
- **Cores sorteadas:** `sortearTrio()`, de `src/esquema/trios-da-sorte.ts`, devolve um trio harmônico do catálogo `trios-da-sorte.json`, nunca o mesmo do sorteio anterior. Todos passam no motor sem ajuste no modo do próprio fundo; metade tem fundo claro e metade, escuro. É sugestão: mostre com o `LuckyPalette` e grave só quando o lojista aceitar.
- **Mudou o motor:** rode `node scripts/gerar-trios-da-sorte.mjs` e commite o catálogo; rode também `node scripts/gerar-referencia-do-esquema.mjs` e commite a grade `esquema-referencia.json` junto. O teste daqui e a suíte do menu, que tem o mesmo motor em C#, ficam vermelhos se ela não acompanhar.

## Como a lib cresce

- Antes de criar um componente visual num produto, procure no catálogo abaixo.
- Se não existe e pode servir a outro produto, mesmo que hoje só um use, ele nasce aqui. A ordem é lib (commit na `main`) → ponteiro do submódulo no produto.
- Fica no produto só o que tem regra de negócio dele e não se repete.
- Variação de um componente que já existe entra como prop nova, opcional, no componente daqui, nunca como cópia no produto.
- Componente novo entra no catálogo, no nível dele, com teste e exemplo.

## Migrar de um app com a camada antiga

Os apps do Create React App (`cl.adm`, `mkt`, `mkt.a`, `rev`, `hub`) usam a camada antiga, que ficou na branch `legado-mui` da react-lib. Eles seguem nela até migrar, e migram direto para o Vite, importando daqui com o alias de "Como usar". Cada peça antiga tem destino:

| Camada antiga | Aqui |
| --- | --- |
| `Modal`, `ModalConfirmacao`, `ModalTitulo` | `Dialog`, `ConfirmDialog`, `ReasonDialog` |
| `Login`, `colibri-ui/auth/LoginPage`, `AuthLayout` | `LoginScreen` |
| `PasswordField`, `colibri-ui/auth/PasswordInput` | `PasswordInput` |
| `RedefinirSenha`, `Esqueci`, `ForgotPasswordPage` | **sem equivalente** (ver "Lacunas") |
| `colibri-ui/FormField`, `fieldProps` | `Field` (`rotulo`, `erro`, `dica`, `obrigatorio`) |
| `colibri-ui/SwitchField` | `SwitchField` |
| `Mascaras`, `InputValor`, `InputCodigo`, `InputConversao` | `CnpjInput`, `CepInput`, `TelefoneInput`, `CentavosInput`, `OneTimeCodeInput`, `TimeInput` |
| `Loading`, `LoadingCircular`, `LoadingButton` | `Loading`, `Button` |
| `colibri-ui/LoadingOverlay`, `LoadingContext` | `LoadingOverlay ativo={…}`, `LoadingProvider` e `useLoading` |
| `Notificacao`, `NotificacaoContext`, `Alerta` | `ToastProvider`, `useToast` |
| `AlertaErro`, `AlertaSucesso`, `PainelMsg` | `Alert`, `Notice` |
| `ErrorBoundary` | `ErrorBoundary` |
| `colibri-ui/Drawer` | `Drawer` |
| `colibri-ui/Tabela`, `TabelaPage` | `DataTable`, `DataTablePage` (sem rolagem virtual) |
| `colibri-ui/shell/AppShell`, `header/*`, `PageTemplate` | `AppShell` (com `SecaoNavegacao`), `UserMenu`, `Page`, `Section` |
| `colibri-ui/shell/TopbarMenu` | `TopbarMenu` |
| `colibri-ui/ThemeMode`, `LibThemeToggle` | `ThemeToggle`, `ScriptTema` (a chave `cm-theme` é a mesma) |
| `Api`, `context/AuthContext` | `criarApi`, `AuthProvider` e `useAuth` |
| `Util`, `Validator`, `cnpjValido`, `hooks/useForm`, `hooks/useDimensions` | formatadores, `validar`, `cnpjValido` de `formatos`, `useFormulario`, `useDimensoes` |
| `ThemeContext`, `@nui/mui-theme`, `hooks/useClasses`, `useTableHeight`, `GridPage`, `LigthTooltip`, `muiCompat`, DevExtreme | **descartados**: dependem de MUI ou DevExtreme, e o kit os substitui |

**Lacunas** (nada aqui ainda, por decisão de produto ou por falta de uso): "esqueci a senha" e a troca de senha por token do e-mail; rolagem virtual de milhares de linhas na tabela; `formatarIdInstalacao` e `formatarCodigoAtivacao` são regra do Colibri e estão nos utilitários só porque os apps cloud os usam.

## Base visual

A base visual é o perfil Admin do Colibri Design Kit. Cada componente emite as classes `cm-` do kit: a regra visual está no `DESIGN.md` do kit, e o CSS vem de `colibri-ui/`. O kit é a base visual, não o produto final: o que ele não cobre e os apps precisam fica no `react-components.css` deste pacote.

Os apps carregam os 3 arquivos, nesta ordem:

```ts
import '@colibri/react-components/colibri-ui/icons/bootstrap-icons.min.css';
import '@colibri/react-components/colibri-ui/colibri-ui.css';
import '@colibri/react-components/react-components.css';
```

Regras do pacote (ver também o `AGENTS.md` do lib):

- Textos entram por props, em português, sem biblioteca de i18n; o pacote não importa `next`.
- Props só aditivas: prop nova é opcional ou tem valor padrão.
- Componente novo segue a anatomia do kit quando o kit tem a peça. O que o kit não cobre nasce aqui: o CSS vai no `react-components.css`, só com os tokens do kit (`--cm-*`) e classes com o prefixo `cr-` (nunca uma classe `cm-` nova). Os arquivos de `colibri-ui/` não são editados à mão.
- Cada componente tem teste de marcação, de comportamento e do axe (sem violação `critical` nem `serious`). Os testes se chamam `*.teste.tsx`, e não `*.test.tsx`: o Jest do Create React App roda todo `*.test.*` dentro do `src` do app, e a lib entra assim nos apps que a recebem como submódulo.

## Níveis

| Nível       | O que é                                                                            | Onde fica                        |
| ----------- | ---------------------------------------------------------------------------------- | -------------------------------- |
| Fundamentos | Cores, tipografia, espaçamento, raios, sombras, camadas e ícones (tokens `--cm-*`) | `colibri-ui/`, do kit            |
| Átomos      | A menor peça com função própria: botão, campo, etiqueta                            | Aqui                             |
| Moléculas   | Átomos juntos numa função: campo com rótulo e erro, grupo de botões, busca         | Aqui                             |
| Organismos  | Blocos de tela: tabela, formulário, diálogo, barra de ferramentas, seletor de loja | Aqui                             |
| Templates   | O esqueleto da página: lateral, barra superior e conteúdo; a tela de entrada       | Aqui (`AppShell`, `LoginScreen`) |
| Páginas     | As telas, com os dados de cada app                                                 | Nos apps                         |

## Catálogo

### Átomos

| Componente                    | Classe               | Para quê                                                                                                       |
| ----------------------------- | -------------------- | -------------------------------------------------------------------------------------------------------------- |
| `Button`                      | `.cm-btn`            | Variantes `principal`, `secundario` e `perigoTexto` (excluir dentro do diálogo de edição); `tamanho="pequeno"` |
| `IconButton`                  | `.cm-icon-btn`       | Ação só com ícone, com `title` e `aria-label`                                                                  |
| `Tag`                         | `.cm-tag`            | Estado curto, opção sim/não (`desligada`) e tipo do pedido (`entrega`, `retirada`…)                            |
| `Input`, `Select`, `Textarea` | `.cm-input`          | Controles de 32 px; `mono` para números e horários                                                             |
| `Checkbox`                    | `.cm-check`          | Caixa de seleção; `aninhada` para a opção dependente                                                           |
| `Switch`                      | `.cm-switch`         | Chave liga/desliga com o estado escrito ao lado (`ligado`/`desligado`); nome por `rotulo` ou `aria-labelledby` |
| `Panel`                       | `.cm-panel`          | Superfície                                                                                                     |
| `ThemeToggle`, `ScriptTema`   | `.cm-topbar__action` | Tema claro e escuro da barra superior                                                                          |

### Moléculas

| Componente              | Classe                                       | Para quê                                                                                     |
| ----------------------- | -------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `ButtonGroup`           | `.cm-btn-group`                              | Botões lado a lado, sempre em grupo, com o principal à direita                               |
| `ToggleGroup`           | `.cm-btn-group--compact` + `.cm-btn--toggle` | Troca de aba ou de vista dentro da página (ex.: Dados, Horários, Entrega, Pagamento)         |
| `IconGroup`             | `.cm-icon-group`                             | Ações de linha; a destrutiva por último                                                      |
| `Tags`, `TagFilter`     | `.cm-tags`, `.cm-tag-filter`                 | Etiquetas juntas; filtro da lista no cabeçalho da seção, com a contagem no texto             |
| `Notice`                | `.cm-notice`                                 | Faixa de estado (ex.: "Aberta agora, fecha às 23:30"); `bloco` ocupa a largura toda          |
| `LogoPalette` | `.cr-paleta-da-logo` | O botão de sugerir cores pela logo gravada, a leitura, a falha e o `PaletteSuggestion`; sugere sozinho quando a logo muda |
| `LuckyPalette` | `.cr-paleta-da-logo` | O botão «Estou com sorte»: sorteia um trio do catálogo, mostra no `PaletteSuggestion` e espera a gravação |
| `PaletteSuggestion` | `.cr-paleta` | As três cores sugeridas, pela logo ou pelo sorteio, com nome e código, e os botões de usar e dispensar |
| `Alert`                 | `.cm-alert`                                  | Erro bloqueante, com a causa e o próximo passo                                               |
| `EmptyState`, `Loading` | `.cm-empty`, `.cm-spin`                      | Lista vazia e carregamento                                                                   |
| `Field`                 | `.cm-field`                                  | Rótulo, dica e erro ligados ao controle (`id`, `aria-describedby`, `aria-invalid`)           |
| `InputGroup`            | `.cm-input-group`                            | Prefixo ou sufixo unido ao campo (ex.: "R$", "min")                                          |
| `PasswordInput`         | `.cm-input-group`, `.cr-senha`               | Campo de senha com o botão do olho, que mostra e esconde o que foi digitado (`aria-pressed`) |
| `SearchInput`           | `.cm-search`                                 | Busca da barra de ferramentas                                                                |
| `CheckList`             | `.cm-check-list`                             | Caixas de seleção, uma por linha                                                             |
| `Choices`               | `.cm-choices`                                | Opções exclusivas com descrição (ex.: Disponível, Pausado hoje, Oculto)                      |
| `Pairs`                 | `.cm-pairs`                                  | Pares rótulo e valor (`<dl>`) num bloco com título                                           |
| `Card`, `CellText`      | `.cm-card`, `.cm-cell`                       | Cartão de resumo; texto da célula com título e linha de apoio                                |
| `CnpjInput`, `TelefoneInput`, `CepInput` | `.cm-input.cm-mono`         | Campo com a máscara brasileira; o valor sai no formato do contrato (sem máscara, telefone em E.164) |
| `CentavosInput`         | `.cm-input-group`, `.cm-input.cm-mono`       | Dinheiro em centavos, com o "R$" unido; os dígitos entram pela direita; vazio é `null`       |
| `OneTimeCodeInput`      | `.cm-input.cm-mono`                          | Código de 6 dígitos do app autenticador, com `autocomplete="one-time-code"`                  |
| `TimeInput`             | `.cm-input.cm-mono`, `.cr-hora`              | Hora em 24 horas (`HH:MM`), com os dois pontos automáticos; confira com `horaValida`         |
| `SwitchField`           | `.cm-field`, `.cm-switch`                    | Chave num formulário: rótulo acima, estado ao lado, dica opcional; `aninhada` para o campo que depende de outro |
| `CheckboxGroup`         | `.cm-field`, `.cm-check-list`, `.cm-toggles` | Várias opções com um rótulo só, em lista ou em grupo de alternância (formas, bandeiras, escopos) |
| `CopyButton`, `CopyableCode` | `.cm-btn--sm`, `.cm-code`, `.cr-copiavel` | Copiar para a área de transferência, com "Copiado" anunciado; o valor em mono com o botão ao lado |
| `QrCode`                | `.cm-qr`                                     | Código QR em SVG, preto e branco nos dois temas, gerado na hora (`qrcode-generator`)         |
| `RequirementList`       | `.cr-requisitos`                             | O que está feito e o que falta (conferência da aprovação, o que falta para enviar o cadastro) |
| `UserStatusTag`         | `.cm-tag`                                    | Situação do operador ou do usuário (`ativo`, `desativado`), conferida com os dois contratos  |
| `InviteStatus`          | `.cm-tag`, `.cr-situacao`                    | Convite pendente ou expirado, pelo `expiraEm`, com quando expira ou expirou                  |
| `Breadcrumb`            | `.cr-trilha`                                 | Trilha dos níveis acima da página, com link para voltar; no celular, a seta de voltar        |
| `Pagination`            | `.cr-paginacao`, `.cm-btn-group`             | Paginação por cursor: o número da página e Anterior e Próxima; com `usePaginacaoPorCursor`   |

### Organismos

| Componente                                        | Classe                                                                   | Para quê                                                                                                |
| ------------------------------------------------- | ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------- |
| `Toolbar`, `ToolbarHint`                          | `.cm-toolbar`                                                            | Primeira linha da página: busca ou contexto à esquerda; estado e ações à direita                        |
| `Section`                                         | `.cm-section__head`                                                      | Seção com título, contagem, ferramentas e dica                                                          |
| `Cards`                                           | `.cm-cards`                                                              | Resumo de poucos fatos, só na página inicial; aceita o `Link` do app                                    |
| `FormPanel`, `FormActions`, `FormRow`, `Fieldset` | `.cm-panel.cm-form`, `.cm-form__actions`, `.cm-form-row`, `.cm-fieldset` | Formulário de um grupo de configurações, com campos lado a lado, divisões e o Salvar do grupo no fim    |
| `Table`                                           | `.cm-table`                                                              | Tabela com colunas em `--cm-cols`, ordenação de uma seta, colunas numéricas à direita, ações e vazio; `rodape` para a paginação |
| `DataTable`, `DataTablePage`, `useDataTable` | `.cm-table`, `.cr-dtabela__*` | Tabela com os dados no cliente: busca sem acento, ordenação (vazio no fim), filtro de cabeçalho com contagem, seleção, linha expansível, duplo clique e colunas que somem pela largura (o valor vai para o detalhe). Mesma grade da `Table`: use esta com os dados todos no app, a `Table` quando o servidor ordena e pagina. `DataTablePage` junta a barra (busca, contagem, atualizar, exportar, ações) e a tabela |
| `ToastProvider`, `useToast` | `.cr-toast` (o kit não tem o toast) | Aviso passageiro no canto superior direito. Provider uma vez na raiz; `useToast()` dá `sucesso`, `aviso`, `erro`, `info`, `notificar`, `fechar` e `limpar`. Sucesso, aviso e info somem em 6 s (o tempo para com o mouse ou o foco em cima); o erro fica até fechar e é anunciado como `alert`. Até 4 ao mesmo tempo (`maximo`). Texto do fechar em `textos` (`TEXTOS_TOAST_PADRAO`) |
| `ErrorBoundary` | `.cm-error` (via `ErrorCard`) | Barreira de erro de renderização: mostra o `ErrorCard` em vez de página em branco. `fallback` (elemento ou função com `tentarDeNovo`), `aoErrar(erro, info)` para o log, `chavesDeRedefinicao` para tentar de novo quando a rota muda, `mostrarDetalhes` para a pilha |
| `Drawer` | `.cm-drawer`, `.cr-drawer__titulo` | Painel lateral da direita (lista de notificações, detalhe de um registro). Aberto: foco no fechar, Tab preso, Esc fecha e o foco volta a quem abriu. Sempre montado para animar a saída; fechado é inerte e `aria-hidden`. `acoes` no cabeçalho. Sem fundo escurecido, e clicar fora não fecha |
| `LoadingOverlay` | `.cr-loading-overlay` (o kit não tem) | Carregamento bloqueante sobre a página, ligado por `ativo` (o app liga ao estado de carregamento dele). Cobre os cliques, não o Tab. Para uma área só, use `Loading` |
| `TopbarMenu` | `.cm-topbar__action`, `.cm-menu--float`, `.cr-menu__opcao` | Ação da barra superior que abre uma lista de opções que chamam uma função (trocar de loja ou de ambiente); Esc e clique fora fecham com o foco no botão |
| `RecordView`, `RecordBlock`, `RecordSection`     | `.cm-record`, `.cr-ficha`                                                | Ficha do registro, só leitura: blocos de pares rótulo e valor, a mídia à direita e seções embaixo       |
| `ReasonDialog`                                    | `.cm-dialog`, `.cr-contador`                                             | Confirmação que exige motivo (suspender, devolver), com contador e o mínimo do schema `Motivo`          |
| `AddressFields`                                   | `.cm-form-row`, `.cr-endereco`                                           | Campos do `Endereco` dos contratos: CEP e logradouro; número e complemento; bairro, cidade e UF          |
| `Dialog`, `ConfirmDialog`                         | `.cm-dialog`, `.cr-dialog--*`                                            | Diálogo modal sobre o `<dialog>` nativo, em 3 larguras; confirmação em dois passos, com `enviando` e `erro` |
| `InviteDialog`                                    | `.cm-dialog`, `.cr-campos`                                               | Convite de uma pessoa: nome e e-mail conferidos; o portal acrescenta o papel                            |
| `ChangePasswordForm`                              | `.cm-panel.cm-form`                                                      | Troca da senha (`TrocaSenha`): atual, nova e repetição, com o mínimo de 12 caracteres                   |
| `TwoFactorSetup`, `RecoveryCodes`                 | `.cm-qr`, `.cr-duas-etapas`, `.cr-codigos`                               | Ativação das duas etapas (QR code, segredo e 1º código) e os códigos de recuperação, mostrados uma vez  |
| `RepeatableRows`                                  | `.cr-linhas`                                                             | Linhas com adicionar e remover para os arrays do contrato (turnos, faixas de entrega, opções), com o foco certo |
| `SortableList`                                    | `.cm-drag-handle`, `.cr-ordenavel`                                       | Reordenar pela alça, com onde o item cai; subir e descer pelo teclado, com a posição anunciada          |
| `ImageUpload`                                     | `.cm-import`, `.cr-imagem`                                               | Foto com a situação e a área de soltar; o arquivo é conferido no navegador com as regras do contrato     |
| `OneTimeSecret`                                   | `.cm-notice`, `.cm-code`, `.cr-segredo`                                  | Segredo mostrado uma vez só (`clientSecret`, segredo do webhook), com o aviso e o copiar                 |
| `StoreSelector`                                   | `.cr-seletor`, `.cm-menu--float`                                         | Troca da loja em uso na barra superior; com uma loja só, mostra o nome                                  |
| `LanguageMenu`                                    | `.cm-menu`                                                               | Idioma da barra superior                                                                                |
| `UserMenu`                                        | `.cr-usuario`, `.cm-menu--float`                                         | Conta de quem entrou na barra superior, depois da linha vertical: nome, e-mail e Sair (`POST` na saída)  |
| `ErrorCard`                                       | `.cm-login__card.cm-error`                                               | Página de erro dentro do shell: endereço inexistente (404) ou falha ao carregar, com a volta ao início   |

### Templates

| Componente    | Classe      | Para quê                                                                                             |
| ------------- | ----------- | ---------------------------------------------------------------------------------------------------- |
| `AppShell`    | `.cm-shell` | Lateral, barra superior e área de conteúdo, com o pular para o conteúdo; aceita o `Link` do app, **seções que recolhem na lateral, aviso global (`aviso`), lateral recolhida lembrada (`lembrarRecolhida`) e a troca de página de apps de página única (`chavePagina`)** |
| `LoginScreen` | `.cm-login` | Tela de entrada dos fronts: o app passa o logo, o nome do produto, a URL da API de login e o destino |

### Utilitários

Não são componentes visuais: normalizam o que todo app repete. Ficam em `src/utilitarios/`, sem dependência externa (nem axios, moment, uuid, latinize, react-promise-tracker ou i18next).

| Peça | O que faz |
| --- | --- |
| `criarApi({ cliente, aoNaoAutorizado?, rastrear?, aoErrar? })` | Chamadas REST (`get`, `del`, `post`, `put`, `enviarArquivo`, `enviarBlob`, `executar`) sobre o cliente HTTP do app (axios ou outro, no formato de requisição e resposta do axios). Nunca lança: devolve a resposta do erro (ou `undefined` sem rede). No 401 chama `aoNaoAutorizado`; sem ele, vai para `/`. Por padrão passa cada requisição pelo `rastreadorPadrao`, que o `LoadingProvider` observa; o argumento `comCarregamento = false` pula o rastreio |
| `isSucesso`, `isErro`, `isLoading` | Classificam a resposta: sucesso é 200/201/202/204; erro é qualquer outro status; `loading` é o estado montado pelo app |
| `LoadingProvider`, `useLoading()` | `carregando` é verdadeiro enquanto há requisição rastreada ou `definirCarregando(true)` à mão. `criarRastreador()` cria um rastreador isolado (testes, ou área com carregamento próprio) |
| `AuthProvider`, `useAuth()` | Quem está logado (`autenticado`, `usuario`), se o login deve aparecer (`mostrarLogin`) e as ações `entrar(usuario)`, `sair()`, `pedirLogin(aoEntrar?)`. Não conhece endpoint nem formato de usuário: o app faz o login e informa o resultado. `usuarioInicial` começa autenticado |
| `useFormulario(valoresIniciais, { mensagens? })` | Valores e validação por referência: `registrarCampo(elemento, regras)` no `ref`, `aoMudar`/`aoMarcar`/`aoDefinir`, `aoEnviar(callback)` (valida os campos habilitados, mostra `erros`, foca o primeiro com erro), `temErro`, `limpar`, `limparErros`, `removerCampo(s)` |
| `validar(valores, nome, regras)`, `mensagemDeErro`, `MENSAGENS_VALIDACAO_PADRAO` | Regras: `obrigatorio`, `email`, `cnpj`, `url`, `tamanhoMinimo`, `tamanhoMaximo`, `temNumero`, `temMaiuscula`, `temEspecial`, `versao`, `cname`, `igualA`. Devolve o código do primeiro erro; o texto vem de `mensagens` (padrão em português, `{tam}` nas de tamanho) |
| `useDimensoes()` | Largura e altura da janela, atualizadas no `resize` |
| `formatarDataBR`, `formatarDataHoraBR`, `formatarDataHoraSegundosBR` | `DD/MM/AAAA`, com hora, com segundos. Aceitam texto ISO, `Date` e número; `{ fusoHorario }` escolhe o fuso (`'UTC'` para não converter). Vazio ou inválido devolve `null` |
| `formatarPreco`, `formatarPrecoSemMoeda`, `formatarPrecoZero`, `formatarQuantidade`, `arredondar` | Números em pt-BR e arredondamento sem erro de ponto flutuante. Dinheiro em centavos é o `formatarCentavos` de `formatos` |
| `semAcento`, `idCurto`, `agruparComHifen`, `formatarIdInstalacao`, `formatarCodigoAtivacao` | Texto para busca, id curto aleatório de 8 hex e os códigos do Colibri em grupos |

CNPJ, telefone, CEP e hora continuam em `formatos` (`formatarCnpj`, `cnpjValido`, `soDigitos`…).

## Exemplos

Campo com prefixo e dica:

```tsx
<Field rotulo="Pedido mínimo" dica="Sem contar a taxa de entrega.">
    {(controle) => (
        <InputGroup prefixo="R$">
            <Input {...controle} mono inputMode="decimal" />
        </InputGroup>
    )}
</Field>
```

Tabela com ordenação (o app ordena os itens):

```tsx
<Table
    colunas={[
        {
            chave: 'nome',
            titulo: 'Loja',
            largura: 'minmax(200px, 1.6fr)',
            principal: true,
            ordenavel: true,
            celula: (l) => <CellText titulo={l.nome} sub={l.cidade} />,
        },
        {
            chave: 'pedidos',
            titulo: 'Pedidos hoje',
            largura: '120px',
            numerica: true,
            mono: true,
            celula: (l) => l.pedidos,
        },
    ]}
    itens={lojas}
    chave={(l) => l.id}
    ordenacao={ordenacao}
    aoOrdenar={trocarOrdenacao}
    vazio={<EmptyState titulo="Nenhuma loja" />}
/>
```

Seletor de loja nas ações da barra superior, antes do tema (cada acesso é uma loja; a troca carrega o app inteiro para a loja escolhida):

```tsx
<StoreSelector
    rotulo="Trocar de loja"
    titulo="Suas lojas"
    dica="Trocar de loja recarrega o portal inteiro para a loja escolhida."
    lojas={lojas.map((l) => ({
        id: l.id,
        nome: l.nome,
        href: `/lojas/${l.id}`,
        estado: { rotulo: l.estadoTexto, tom: l.aberta ? 'sucesso' : 'apagada' },
    }))}
    lojaAtiva={lojaId}
/>
```

Confirmação de uma ação destrutiva:

```tsx
<ConfirmDialog
    aberto={confirmando}
    titulo="Suspender loja"
    rotuloConfirmar="Suspender"
    rotuloCancelar="Cancelar"
    rotuloFechar="Fechar"
    aoConfirmar={suspender}
    aoCancelar={() => setConfirmando(false)}
>
    Suspender a loja <strong>{loja.nome}</strong>? O catálogo sai do ar.
</ConfirmDialog>
```

## Formatos brasileiros

O contrato manda os valores sem máscara, e a tela mostra com máscara:

| Valor    | No contrato                      | Na tela              | Campo           | Validação        |
| -------- | -------------------------------- | -------------------- | --------------- | ---------------- |
| CNPJ     | `11222333000181` (14 caracteres) | `11.222.333/0001-81` | `CnpjInput`     | `cnpjValido`     |
| Telefone | `+5511934567890` (E.164)         | `(11) 93456-7890`    | `TelefoneInput` | `telefoneValido` |
| CEP      | `01419001` (8 dígitos)           | `01419-001`          | `CepInput`      | `cepValido`      |
| Dinheiro | `5490` (centavos, `...Centavos`) | `R$ 54,90`           | `CentavosInput` | —                |
| Hora     | `18:30` (24 horas)               | `18:30`              | `TimeInput`     | `horaValida`     |

```tsx
<Field rotulo="CNPJ" erro={erroDoCnpj}>
    {(controle) => <CnpjInput {...controle} valor={loja.cnpj} aoMudar={(cnpj) => mudar({ cnpj })} />}
</Field>
```

- **Campos:** são controlados. O app guarda o valor do contrato, e o campo recebe esse valor em `valor` e devolve o novo em `aoMudar` a cada tecla, ainda incompleto enquanto a pessoa digita. Colar com pontuação (ex.: `+55 (11) 93456-7890`) funciona.
- **Validação:** o app valida antes de enviar, com `cnpjValido`, `telefoneValido` e `cepValido`, e mostra o erro no `Field`.
- **Exibição:** na tabela e na ficha, `formatarCnpj`, `formatarTelefone` e `formatarCep`.
- **CNPJ alfanumérico:** desde julho de 2026, a Receita emite CNPJ com letras nos 12 primeiros caracteres (IN RFB 2.229/2024). O campo e o `cnpjValido` já aceitam os dois formatos.
- **Dinheiro:** o `CentavosInput` recebe e devolve centavos (`number`), ou `null` com o campo vazio, que é diferente de zero (sem pedido mínimo e pedido mínimo de R$ 0,00). Os dígitos entram pela direita, como numa caixa registradora: `5490` mostra `54,90`. Na tabela e na ficha, `formatarCentavos(5490)` dá `R$ 54,90`.
- **Endereço:** o `AddressFields` monta os campos do `Endereco` dos contratos, com o `CepInput`. O valor é um `EnderecoDoFormulario` (todo texto; comece com `ENDERECO_VAZIO`). No envio, o complemento vazio vira `null`. Os rótulos aceitam outro idioma em `textos`.

## Listagem paginada

O kit não tem paginação. As listagens dos contratos paginam por cursor: a resposta traz `proximoCursor` (`null` na última página), e não dá o total nem salta para a página N. Por isso, a paginação é o número da página e Anterior e Próxima. O `usePaginacaoPorCursor` guarda os cursores das páginas já vistas, para o Anterior voltar:

```tsx
const paginacao = usePaginacaoPorCursor();
// GET /v1/admin/lojas?busca=...&cursor=<paginacao.cursor>; ao mudar a busca ou um filtro: paginacao.reiniciar()

<Table
    colunas={colunas}
    itens={resposta.itens}
    chave={(l) => l.id}
    vazio={<EmptyState titulo="Nenhuma loja encontrada" />}
    rodape={
        <Pagination
            pagina={paginacao.pagina}
            temProxima={resposta.proximoCursor !== null}
            carregando={carregando}
            aoAnterior={paginacao.voltar}
            aoProxima={() => resposta.proximoCursor && paginacao.avancar(resposta.proximoCursor)}
        />
    }
/>
```

- **No rodapé da tabela:** a faixa espelha o cabeçalho (o mesmo fundo, o mesmo divisor e o mesmo recuo).
- **Uma página só:** com a primeira página e sem próxima, a paginação e o rodapé somem.
- **Carregando:** os botões ficam desabilitados e a navegação fica `aria-busy`. O número da página é anunciado ao leitor de tela quando muda.

## Tabela com os dados no cliente

```tsx
const colunas: ColunaDados<Loja>[] = [
    { chave: 'nome', titulo: 'Nome', principal: true, valor: (l) => l.nome, celula: (l) => l.nome },
    { chave: 'plano', titulo: 'Plano', largura: '120px', valor: (l) => l.plano, filtro: true, prioridadeOcultar: 1, celula: (l) => l.plano },
    { chave: 'pedidos', titulo: 'Pedidos', numerica: true, largura: '100px', valor: (l) => l.pedidos, celula: (l) => l.pedidos },
];

<DataTablePage
    rotulo="Lojas"
    colunas={colunas}
    itens={lojas}
    chave={(l) => l.id}
    acoes={[{ texto: 'Nova loja', aoClicar: abrir, principal: true }]}
    aoAtualizar={recarregar}
    aoExportar={(itens, colunas) => baixarPlanilha(itens, colunas)}
/>
```

- **Sem rolagem virtual:** os dados vão inteiros ao DOM, o que serve até alguns milhares de linhas. Para mais, use a `Table` com `Pagination`.
- **Filtro de cabeçalho:** compara por igualdade, então vale para valores primitivos. Para datas, devolva texto (ISO) em `valor` quando a coluna tiver `filtro`.
- **`Field`:** aceita `obrigatorio` (asterisco só no visual, `aria-required` no controle) e `className`.

## Ficha do registro e ação com motivo

**Ficha do registro.** O detalhe de um item, só leitura, como a loja para o suporte:

```tsx
<RecordView
    midia={{ titulo: 'Logo', conteudo: <img src={loja.logo} alt="" /> }}
    secoes={<RecordSection titulo="Último contato de sistema">{...}</RecordSection>}
>
    <RecordBlock titulo="Identificação" itens={[{ rotulo: 'CNPJ', valor: formatarCnpj(loja.cnpj), mono: true }]} />
    <RecordBlock titulo="Endereço" itens={[...]} />
    <RecordBlock titulo="Motivo da devolução" largo>{loja.motivoDevolucao}</RecordBlock>
</RecordView>
```

- **Layout:** até 3 colunas de blocos (2 até 1100 px, 1 até 760 px). O bloco `largo` ocupa a linha toda.
- **Painel:** a ficha vem num painel com o recuo do formulário; dentro de outra superfície, use `semPainel`.
- **Títulos:** são `h3` (o `h2` é o da seção da página); `nivel` muda.

**Ação com motivo.** Suspender e devolver uma loja exigem motivo (o schema `Motivo`: de 10 a 500 caracteres). O `ReasonDialog` é a confirmação com o campo do motivo:

```tsx
<ReasonDialog
    aberto={suspendendo}
    titulo="Suspender loja"
    rotuloMotivo="Motivo da suspensão"
    dica="A loja vê este texto no portal."
    rotuloConfirmar="Suspender"
    rotuloCancelar="Cancelar"
    rotuloFechar="Fechar"
    aoCancelar={() => setSuspendendo(false)}
    aoConfirmar={(motivo) => suspender(loja.id, motivo)}
    enviando={enviando}
    erro={erroDaApi}
>
    Suspender a loja <strong>{loja.nome}</strong>? O catálogo sai do ar e os pedidos param.
</ReasonDialog>
```

- **Motivo curto:** não chega ao app. O erro aparece no campo, que recebe o foco.
- **Envio:** `aoConfirmar` recebe o texto sem os espaços das pontas. Enter quebra a linha; quem envia é o botão principal.
- **Ao reabrir:** o campo volta vazio.
- **Enquanto envia:** os botões e o campo ficam desabilitados, e `erro` mostra a resposta da API acima do campo.
- **Texto longo:** o `Textarea` do lib tem a altura das linhas (`rows`). O `.cm-input` do kit é só para uma linha.

## Equipe e convites

O admin (operadores) e o portal (usuários da loja) têm a mesma tela de equipe: as pessoas com acesso, os convites pendentes e as ações de desativar, reativar, reenviar e cancelar.

```tsx
// Coluna de situação da pessoa e do convite
{ chave: 'situacao', titulo: 'Situação', celula: (p) => <UserStatusTag situacao={p.situacao} /> }
{ chave: 'convite', titulo: 'Situação', celula: (c) => <InviteStatus expiraEm={c.expiraEm} /> }
// "Pendente · expira em 3 dias" ou "Expirado · expirou há 5 dias"

<InviteDialog
    aberto={convidando}
    titulo="Convidar operador"
    descricao="A pessoa recebe um e-mail com um link válido por 7 dias."
    dicaEmail="Só e-mails da Colibri."
    rotuloConfirmar="Convidar"
    rotuloCancelar="Cancelar"
    rotuloFechar="Fechar"
    aoCancelar={() => setConvidando(false)}
    aoConfirmar={({ nome, email }) => convidar({ nome, email })}
    enviando={enviando}
    erro={erroDaApi}
    erros={errosPorCampo}
>
    {/* No portal: o Field do papel, controlado pelo app */}
</InviteDialog>

<ConfirmDialog aberto={...} titulo="Desativar operador" rotuloConfirmar="Desativar" enviando={enviando} erro={erroDaApi} {...}>
    Desativar <strong>{operador.nome}</strong>? A pessoa deixa de entrar no admin.
</ConfirmDialog>
```

- **Situação:** ativo em sucesso; desativado apagado. Um teste confere `SITUACOES_ACESSO` com `SituacaoOperador` (admin) e `SituacaoUsuario` (portal). Para "Ativa", passe `rotulos`.
- **Convite:** os contratos não trazem a situação do convite; o `InviteStatus` a tira do `expiraEm` (`conviteExpirado`). O expirado fica em aviso: só volta a valer se alguém reenviar.
- **Convidar:** o nome (de 2 a 80 caracteres) e o e-mail chegam ao app já conferidos e sem os espaços das pontas. Com erro, o foco vai ao 1º campo errado. Os erros da API vão em `erros` (por campo, o `errors` do `400`) e em `erro` (sem campo, como o `409`). Ao abrir de novo, os campos vêm vazios.
- **Confirmar:** desativar, reativar, reenviar e cancelar o convite usam o `ConfirmDialog`, com `enviando` e o `erro` da API.

## Minha conta

`/eu/senha` e `/eu/duas-etapas` são iguais nos dois contratos. O lib traz as duas telas prontas; o app chama a API e trata a resposta:

```tsx
<Section titulo="Senha">
    <ChangePasswordForm key={trocas} aoEnviar={trocarSenha} enviando={enviando} erro={erro} erros={erros} />
</Section>

<Section titulo="Verificação em duas etapas">
    {codigos ? (
        <RecoveryCodes codigos={codigos} />
    ) : (
        <TwoFactorSetup otpauthUri={inicio.otpauthUri} segredo={inicio.segredo} aoConfirmar={confirmar} erro={erro} />
    )}
</Section>
```

- **Senha:** o mínimo de 12 caracteres (`minimo`) e a repetição são conferidos antes do envio; o foco vai ao 1º campo errado. Senha atual errada e senha vazada voltam da API em `erros`. Depois de trocar, mude a `key` para limpar os campos e avise com um `Notice`; a API encerra as outras sessões.
- **Duas etapas:** o `POST /eu/duas-etapas` devolve o `otpauthUri` e o `segredo`. O `TwoFactorSetup` mostra o QR code, o segredo em grupos de 4 (copiado sem os espaços) e o campo do 1º código, que vai à confirmação só com 6 dígitos.
- **Códigos de recuperação:** a confirmação devolve 10 códigos, mostrados uma única vez. O `RecoveryCodes` mostra o aviso, os códigos e o botão que copia todos.
- **QR code:** o `QrCode` gera o SVG na hora, com o `qrcode-generator` (MIT, sem dependências), sem mandar o segredo a nenhum serviço. Preto e branco nos dois temas, porque o leitor falha com o código invertido.
- **Copiar:** o `CopyButton` troca para "Copiado" por 2 segundos e anuncia ao leitor de tela. Fora de HTTPS, o navegador não deixa copiar, e o botão pede para copiar à mão; o valor ao lado se seleciona inteiro com um clique.

**Lista de requisitos.** O que está feito e o que falta, como a `conferencia` da loja antes da aprovação (admin) ou o que falta para a loja enviar o cadastro (portal):

```tsx
<RequirementList
    rotulo="Conferência"
    resumo
    itens={loja.conferencia.map((c) => ({ chave: c.item, rotulo: ROTULOS_CONFERENCIA[c.item], ok: c.ok, detalhe: c.detalhe }))}
/>
```

- **Pendente:** em aviso por padrão (um problema a resolver); com `tomPendente="neutro"`, é só o próximo passo.
- **Leitor de tela:** cada item diz "Feito:" ou "Pendente:" antes do rótulo; a cor e o ícone só reforçam.

## Opções, listas, imagem e segredo

**Grupos de opções.** O `CheckboxGroup` recebe e devolve o array do contrato (`escopos`, `eventos`, `bandeiras`), na ordem das opções. Com `variante="alternancia"`, vira o grupo de alternância do kit, para escolhas curtas como as formas de pagamento e as bandeiras; a lista, o padrão, aceita uma descrição por opção.

**Linhas e ordem.**
- **`RepeatableRows`:** para as faixas de entrega, os turnos e as opções de um complemento. O app desenha os campos de cada linha e põe a posição no `aria-label` deles (ex.: "Taxa da faixa 2"). A linha nova recebe o foco, e `maximo`/`minimo` seguem o contrato (ex.: até 10 faixas, ao menos 1).
- **`SortableList`:** para a ordem das categorias (`PUT /categorias/ordem`). Arrasta só pela alça, como pede o kit; subir e descer são a alternativa de teclado.

**Imagem.** O `ImageUpload` confere o arquivo antes de entregar ao app: JPG, PNG ou WebP, a partir de 800 × 600 px e até 5 MB. Com a mesma mensagem do contrato ("A imagem tem 640 × 480 px; o mínimo é 800 × 600 px."), a pessoa não espera o envio para saber que a foto é pequena:

```tsx
<ImageUpload
    rotulo="Foto do produto"
    imagem={produto.imagem}
    enviando={enviando}
    erro={erroDaApi}
    aoEscolher={enviarImagem} // POST /imagens; depois use o id no produto e acompanhe a situação
    aoRemover={() => mudar({ imagemId: null })}
/>
```

A situação da imagem vem da API: processando, aprovada ou recusada, com o `motivoRecusa`. A API confere de novo no processamento.

**Segredo mostrado uma vez.** O `SistemaCriado` e o `WebhookCriado` trazem o segredo só na resposta da criação. O `OneTimeSecret` mostra o aviso e cada valor com o copiar:

```tsx
<OneTimeSecret
    valores={[
        { rotulo: 'Client ID', valor: criado.sistema.clientId },
        { rotulo: 'Client secret', valor: criado.clientSecret },
        { rotulo: 'Endereço do token', valor: criado.tokenUrl },
    ]}
/>
```

## Layout privado

As páginas depois da entrada ficam dentro do `AppShell`: a lateral com a marca, a navegação e a versão; a barra superior com o título da página e as ações; o conteúdo. O portal e o admin montam o mesmo esqueleto, e cada um passa os itens do menu e as ações dele.

No Next.js, o layout privado é um componente de cliente num grupo de rotas (ex.: `app/(privado)/layout.tsx`), que passa o `Link` do Next em `link` para a troca de página não recarregar o shell. O item ativo e o título vêm do caminho atual:

```tsx
'use client';

import { AppShell, ThemeToggle, UserMenu } from '@colibri/react-components';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const MENU = [
    { rotulo: 'Início', href: '/inicio', icone: 'bi-house-door' },
    { rotulo: 'Lojas', href: '/lojas', icone: 'bi-shop' },
];

export function LayoutPrivado({ operador, children }) {
    const caminho = usePathname();
    const itens = MENU.map((item) => ({
        ...item,
        ativo: caminho === item.href || caminho.startsWith(`${item.href}/`),
    }));
    return (
        <AppShell
            nomeApp="Colibri Delivery Admin"
            hrefInicio="/inicio"
            tituloPagina={itens.find((item) => item.ativo)?.rotulo ?? 'Início'}
            itensNavegacao={itens}
            versao="Versão 0.1.0 (a1b2c3d)"
            textos={TEXTOS_SHELL}
            link={Link}
            paginaInicial={caminho === '/inicio'}
            acoes={
                <>
                    <ThemeToggle textos={{ ativarEscuro: 'Ativar tema escuro', ativarClaro: 'Ativar tema claro' }} />
                    <UserMenu
                        rotulo="Sua conta"
                        nome={operador.nome}
                        email={operador.email}
                        sair={{ rotulo: 'Sair', url: '/api/sessao/saida' }}
                    />
                </>
            }
        >
            {children}
        </AppShell>
    );
}
```

- **Casca do conteúdo:** o `AppShell` envolve o conteúdo em `.cm-content` > `.cm-page`, com o mesmo recuo da lateral e da barra e o mesmo intervalo entre os blocos em todas as páginas. A página entrega só os blocos (seções, tabelas, painéis), sem `cm-page` próprio. Na página inicial, `paginaInicial` põe a marca-d'água do kit.
- **Estado vazio:** o `EmptyState` tem respiro interno para ficar dentro de um painel ou de uma tabela; solto na página, ele parece desalinhado. Sem tabela ainda, ponha-o num `Panel`.
- **Ações da barra, nesta ordem:** o seletor de loja (só no portal), o tema, o idioma (quando o app tiver) e, por último, a conta. O `UserMenu` já desenha a linha vertical que separa a conta das outras ações (`separador={false}` tira).
- **Lateral sobreposta:** até 920 px, escolher um item da navegação fecha a lateral, porque com o `Link` a página troca sem recarregar.
- **Sair:** o `UserMenu` envia um formulário comum (`POST`) para a rota de saída do próprio app (BFF), que encerra a sessão, apaga o cookie e redireciona para a tela de entrada. Funciona mesmo antes do JavaScript carregar.

**Trilha.** Página de dentro de um item do menu (cadastro, detalhe, edição) passa em `trilha` os níveis acima dela. A barra mostra "Lojas › Nova loja", com Lojas como link de volta à lista; no celular, sobra a seta de voltar. O item do menu continua ativo:

```tsx
<AppShell tituloPagina="Nova loja" trilha={[{ rotulo: 'Lojas', href: '/lojas' }]} link={Link} ...>
```

- **Níveis:** do mais alto ao mais próximo (ex.: Lojas › Bella Massa · Centro, na página Editar). O título continua sendo o `h1` da barra.
- **Fora da barra:** o `Breadcrumb` também funciona sozinho, no conteúdo, com a página atual em `atual`.

- **Seções na lateral:** `itensNavegacao` aceita itens soltos e seções (`{ id, rotulo, itens }`), misturados na ordem da lateral. O título da seção é um botão (`aria-expanded`) que recolhe e abre a lista; nasce aberta. O app calcula o `ativo` de cada item (sem dependência de roteador).
- **`aviso`:** o aviso global (`cm-banner`) no topo da área de rolagem, abaixo da barra superior.
- **`lembrarRecolhida`:** grava a lateral recolhida em `localStorage` (`cm-shell-collapsed`) e restaura depois da hidratação, sem animação. Só acima de 920 px. Padrão `false`.
- **`chavePagina`:** em app de página única o shell não remonta a cada rota; quando a chave muda, a lateral sobreposta fecha e a rolagem volta ao topo. Em app com página por rota (Next), não precisa.
- **`TopbarMenu`** nas `acoes`, antes do tema e do usuário: `<TopbarMenu rotulo="Loja" texto={loja.nome} icone="bi-shop" opcoes={lojas.map((l) => ({ chave: l.id, rotulo: l.nome, selecionada: l.id === loja.id, aoEscolher: () => trocar(l.id) }))} />`.

## Páginas de erro

O endereço que não existe (404) e a página que falhou ao carregar aparecem dentro do `AppShell`, com o `ErrorCard`: o cartão de erro do kit, com o ícone do tipo, o título, uma frase e a volta ao início. O título da barra superior repete o do cartão, e nenhum item da navegação fica ativo.

```tsx
<ErrorCard
    tipo="naoEncontrada"
    titulo="Página não encontrada"
    texto="O endereço não existe ou mudou."
    voltar={{ rotulo: 'Voltar ao início', href: '/inicio' }}
    link={Link}
/>
```

- **Tipos:** `naoEncontrada` (ícone `bi-signpost-split`) e `erro` (`bi-exclamation-triangle`). Os textos vêm do app, para cada front usar os dele e o idioma dele.
- **Título:** `h2`, porque o `h1` é o título da barra superior. O cartão é anunciado como alerta (`role="alert"`).
- **No Next.js:**
    - o `app/not-found.tsx` atende o endereço sem rota e o `notFound()` das páginas;
    - o `error.tsx` do grupo privado atende a falha de uma página, dentro do layout que já monta o shell;
    - o `app/global-error.tsx` atende a falha do layout raiz. Ele monta o próprio documento, com o CSS do kit e o `ScriptTema`.
- **Detalhe do erro:** a página nunca mostra a mensagem nem a pilha. O Next já esconde a mensagem dos erros do servidor em produção, e o `digest` fica só no log.

## Tela de entrada

O `LoginScreen` é a tela de login dos fronts: a mesma tela em todos, para não repetir código. Cada app passa só o que muda:

```tsx
import { LoginScreen } from '@colibri/react-components';
import marca from '@colibri/react-components/colibri-ui/logos/colibri-marca.svg';

export default function Entrar() {
    return (
        <LoginScreen
            logo={marca.src}
            nomeProduto="Colibri Delivery Admin"
            api={{ url: '/api/sessao' }}
            hrefSucesso="/inicio"
        />
    );
}
```

- **API:** o componente faz `POST` em `api.url` com `{ "email", "senha" }` em JSON e `credentials: 'same-origin'`. Qualquer 2xx é sucesso. A URL é uma rota do próprio app (BFF), como pedem os contratos do lib: a rota fala com o emissor de tokens, guarda o token no servidor e devolve só um cookie httpOnly. O navegador nunca vê o token.
- **Respostas:**
    - 400, 401, 403 ou 422: credencial recusada. Aparece o aviso acima dos campos (`role="alert"`), os 2 campos ficam inválidos, e a senha é limpa e recebe o foco.
    - 429: aviso de muitas tentativas.
    - Outro status, ou falha de rede: aviso de que não foi possível entrar agora. A senha digitada fica.
- **Campos vazios:** o erro aparece no próprio campo, sem chamar a API, e o foco vai ao 1º campo vazio.
- **Depois de entrar:** a página carrega de novo em `hrefSucesso` (`window.location.assign`), para o app montar a sessão com o cookie novo. `aoEntrar` troca essa navegação. Se o destino vier de um parâmetro da URL (ex.: `?voltar=`), o app confere antes que é um caminho do próprio app (começa com `/` e não com `//`).
- **Senha:** o campo da senha é o `PasswordInput`, com o botão do olho para mostrar o que foi digitado.
- **Textos:** os padrões estão em português (`TEXTOS_LOGIN_PADRAO`); `textos` troca qualquer um deles, para o app traduzir.
- **Fora desta versão:** o código de duas etapas, que entra quando o emissor de tokens existir.

## Diálogo

O `Dialog` usa o `<dialog>` nativo em modo modal: o navegador prende o Tab dentro dele e devolve o foco a quem abriu. Ao abrir, o foco vai ao 1º campo do corpo ou, sem campos, ao botão principal do rodapé; `data-foco-inicial` num elemento escolhe outro. Esc chama `aoFechar`, e quem abriu decide fechar. Com `aoEnviar`, o diálogo vira um formulário, e Enter num campo aciona o principal (`type="submit"`).

Larguras (`largura`): `pequena` (420 px, a do `ConfirmDialog`), `media` (560 px, o padrão) e `grande` (760 px, formulário largo). Na tela estreita, o diálogo ocupa a largura toda menos 16 px de cada lado. Com muito conteúdo, a altura para em 32 px a menos que a janela, e só o corpo rola: o cabeçalho e o rodapé ficam à vista. O fundo escurecido usa o token `--cm-backdrop` do kit e acompanha o tema. Largura, altura e fundo vêm do `react-components.css`; sem ele, o diálogo abre sem largura e sem fundo.

## Seletor de loja

Botão com contorno e o nome da loja em uso, que abre a lista das lojas do usuário (links, sem `role="menu"`, como o `LanguageMenu`): o estado de cada loja numa etiqueta e a atual em azul, com a marca e `aria-current`. Esc e clique fora fecham com o foco no botão; o foco sair dele fecha sem puxar o foco. Até 760 px, o nome some do botão (fica no `aria-label`), a lista ocupa a largura da tela, e a loja única sai da barra. `aoEscolherLoja` roda antes da navegação, por exemplo para lembrar a última loja usada.
