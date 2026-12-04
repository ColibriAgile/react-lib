# Changelog

O que muda em cada versão (tag). Os produtos instalam pela tag; ao subir de versão, leia o que mudou desde a sua.

## Próxima versão

- **Interno:** o lint passou do ESLint para o oxlint, como no tablet e no totem. O `typescript-eslint` não roda com o TypeScript 7, que o Renovate trouxe, e o CI da pasta tinha ficado vermelho. As regras são as mesmas famílias (TypeScript, hooks do React e acessibilidade `jsx-a11y`), e avisos também reprovam (`--deny-warnings`). Nada muda para quem usa a lib.
- **Interno:** a pasta `js/` foi gerada de novo com o TypeScript 7; muda só a ordem dos nomes importados de `react/jsx-runtime`.

## v0.3.0 (2026-12-03)

**Mudança de casa:** a lib passou a morar na pasta `componentes/` da `react-lib`, e as tags passaram a `componentes-vX.Y.Z`. O repositório `colibri-react-components` guarda as versões até a v0.3.0.

Preparação para levar a lib à `react-lib`, que entra como submódulo em apps do Create React App, em JavaScript e no React 18. Nada muda para quem já usa.

- **Novo:** a pasta `js/` e a entrada `@colibri/react-components/js`, a lib em JavaScript puro para os apps que não compilam TypeScript. É gerada do `src/` pelo `pnpm build:js`, e o CI confere que está em dia.
- **Novo:** React 18.2 suportado (`peerDependencies`: `^18.2.0 || ^19.0.0`). `Input`, `Select`, `Textarea`, `SearchInput`, `Checkbox`, `Button`, `IconButton`, `PasswordInput` e os campos com máscara (`CnpjInput`, `TelefoneInput`, `CepInput`, `TimeInput`, `OneTimeCodeInput`, `CentavosInput`) aceitam `ref` por `forwardRef`. Antes, só o `Textarea` aceitava, e só no React 19.
- **Correção:** o `QrCode` funciona sem `TextEncoder`, como no jsdom do Jest do Create React App; o código desenhado é o mesmo.
- **Interno:** os testes passaram a `*.teste.ts(x)`, para o Jest dos apps do Create React App não rodá-los.

## v0.2.1 (2026-12-01)

- **Correção:** no `ReasonDialog`, a pergunta, o erro e o campo do motivo ficam espaçados (`.cr-campos`), como no `InviteDialog`; antes, o rótulo do campo encostava no texto.

## v0.2.0 (2026-12-01)

- **Novo:** `Breadcrumb`, a trilha dos níveis acima da página, com link para voltar e, no celular, a seta de voltar.
- **Novo no `AppShell`:** a prop `trilha` mostra esses níveis antes do título, na barra superior ("Lojas › Nova loja"), e `textos.trilha` troca o rótulo dela. As duas são opcionais: nada muda para quem não usa.

## v0.1.0 (2026-11-30)

Primeira versão: os componentes genéricos que nasceram no `@delivery/ui` do Colibri Delivery, separados dos que têm regra de negócio dele.

- 72 componentes, em átomos, moléculas, organismos e templates (catálogo no README), mais o `usePaginacaoPorCursor`.
- O kit Colibri (`colibri-ui/`) e o CSS da lib (`react-components.css`, classes `cr-`).
- **Mudanças em relação ao `@delivery/ui`:**
  - as classes próprias passaram de `dl-` a `cr-`;
  - o `ImageUpload` recebe a situação e o detalhe da imagem prontos (`imagem.situacao`, `imagem.detalhe`), e os textos dos limites saem dos `limites` passados (`limitesEmTexto`).
