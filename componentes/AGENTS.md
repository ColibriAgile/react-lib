# AGENTS.md

Lib de componentes React dos admins Colibri (`@colibri/react-components`), sobre o Colibri Design Kit. Leia o README antes de mexer: ele tem o catálogo e as regras.

- **Onde mora:** na pasta `componentes/` da `react-lib`. Nada aqui importa os componentes MUI de fora da pasta, e nada de fora da pasta é alterado por mudanças daqui.
- **Fluxo:** cada mudança que os produtos devem receber vira uma tag nova (`componentes-vX.Y.Z`) com a entrada no `CHANGELOG.md`; mudança que quebra quem usa sobe o número do meio enquanto a lib estiver em `0.x`.
- **O que entra aqui:** só componente genérico, que serve a qualquer produto. Regra de negócio de um produto (um enum, um limite ou um formato do contrato dele) fica no repositório do produto, montada com as peças daqui.
- **Regras do código:**
  - textos entram por props, em português, sem biblioteca de i18n; a lib não importa `next`;
  - props novas são opcionais ou têm valor padrão;
  - componente com estado ou efeito leva `'use client'`;
  - o CSS próprio vai no `react-components.css`, só com os tokens do kit (`--cm-*`) e classes `cr-`, nunca uma classe `cm-` nova. Os arquivos de `colibri-ui/` não são editados à mão;
  - cada componente tem teste de marcação, de comportamento e do axe (sem violação `critical` nem `serious`), e entra no catálogo do README;
  - testes em `*.teste.ts(x)`, nunca `*.test.ts(x)`, que o Jest dos apps do Create React App rodaria;
  - nada exclusivo do React 19: `ref` em componente de função entra por `forwardRef`; sem `use()`, `useActionState`, `useOptimistic`, `<Context value>` nem `action={função}`.
- **Antes de subir:** `pnpm format`, `pnpm lint`, `pnpm typecheck`, `pnpm test` e `pnpm build:js` (a pasta `js/` vai no commit; não edite à mão).
