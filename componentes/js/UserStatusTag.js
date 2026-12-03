// Gerado de src/ por scripts/gerar-js.mjs. Não edite: mude o src e rode `pnpm build:js`.
import { jsx as _jsx } from "react/jsx-runtime";
import { Tag } from './Tag.js';
export const SITUACOES_ACESSO = ['ativo', 'desativado'];
export const ROTULOS_ACESSO_PADRAO = {
    ativo: 'Ativo',
    desativado: 'Desativado',
};
/** Ativo em sucesso; desativado apagado (a pessoa não entra, mas nada está errado). */
export const TOM_DO_ACESSO = {
    ativo: 'sucesso',
    desativado: 'apagada',
};
/** Etiqueta da situação de um operador (admin) ou de um usuário da loja (portal). */
export function UserStatusTag({ situacao, rotulos }) {
    return _jsx(Tag, { tom: TOM_DO_ACESSO[situacao], children: rotulos?.[situacao] ?? ROTULOS_ACESSO_PADRAO[situacao] });
}
