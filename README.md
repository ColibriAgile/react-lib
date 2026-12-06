# react-lib

Lib de componentes React dos admins Colibri. É um submódulo git dos repositórios dos produtos: a versão que o app usa é o commit para onde o ponteiro aponta, sem tags nem npm. Atualizar um app é subir o ponteiro.

O código está em [`componentes/`](componentes/README.md) (`@colibri/react-components`, TypeScript, sobre o Colibri Design Kit). Leia o README e o `AGENTS.md` de lá antes de mexer.

A camada antiga (MUI e DevExtreme, em JavaScript, que os apps do Create React App importavam) foi retirada da `main`. Ela continua na branch `legado-mui`, só para consulta e para os apps que ainda não migraram. O README de `componentes/` traz a tabela de equivalência para a migração.
