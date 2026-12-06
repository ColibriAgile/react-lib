# AGENTS.md

Lib de componentes React dos admins Colibri (`@colibri/react-components`), sobre o Colibri Design Kit. Leia o README antes de mexer: ele tem o catálogo e as regras.

- **Onde mora:** na pasta `componentes/` da `react-lib`, que é a única parte do repositório: a camada antiga (MUI e DevExtreme) saiu da `main` e vive só na branch `legado-mui`, para consulta. Não há outra cópia do kit: o `colibri-ui/` daqui é a única.
- **Fluxo:** **NÃO crie tag** (`componentes-vX.Y.Z` ou qualquer outra) **nem suba versão**: a lib não usa tags, versões nem CHANGELOG, e nenhum app resolve a lib por tag ou por npm. Cada mudança é um commit na `main`, com a mensagem dizendo o que muda para quem usa. Os apps recebem a mudança subindo o ponteiro do submódulo da react-lib. Mudança que quebra quem usa é avisada na sala do time e ajustada nos apps na hora.
- **O que entra aqui:** componente genérico, que serve a qualquer produto, e os utilitários que normalizam o comportamento comum dos apps (`src/utilitarios/`: cliente REST, login, carregamento, formulário, validação, formatos). Utilitário recebe tudo por parâmetro (cliente HTTP, destino do 401, textos): nada de endpoint, rota ou formato de usuário de um app, e nenhuma dependência externa nova sem combinar. Regra de negócio de um produto (um enum, um limite ou um formato do contrato dele) fica no repositório do produto, montada com as peças daqui. A exceção é o que mais de um app usa: os formatos de código do Colibri (`formatarIdInstalacao`, `formatarCodigoAtivacao`) ficam nos utilitários por isso.
- **Regras do código:**
  - nomes: componente, provedor e o hook dele em inglês (`ToastProvider`/`useToast`, `DataTable`/`useDataTable`, `AuthProvider`/`useAuth`); função e hook de lógica em português (`useFormulario`, `usePaginacaoPorCursor`, `criarApi`, `formatarCnpj`); props em português;
  - textos entram por props, em português, sem biblioteca de i18n; a lib não importa `next`;
  - props novas são opcionais ou têm valor padrão;
  - componente com estado ou efeito leva `'use client'`;
  - o CSS próprio vai no `react-components.css`, só com os tokens do kit (`--cm-*`) e classes `cr-`, nunca uma classe `cm-` nova. Os arquivos de `colibri-ui/` não são editados à mão;
  - cada componente tem teste de marcação, de comportamento e do axe (sem violação `critical` nem `serious`), e entra no catálogo do README;
  - testes em `*.teste.ts(x)`, nunca `*.test.ts(x)`, que o Jest dos apps do Create React App rodaria;
  - nada exclusivo do React 19: `ref` em componente de função entra por `forwardRef`; sem `use()`, `useActionState`, `useOptimistic`, `<Context value>` nem `action={função}`.
- **Antes de subir:** `pnpm format`, `pnpm lint`, `pnpm typecheck`, `pnpm test`. A lib é só TypeScript em `src/`: o app que a recebe como submódulo a compila (Vite, com alias para `src/index.ts`). Não há pasta `js/` nem passo de build.
