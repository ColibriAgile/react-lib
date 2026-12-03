// Gerado de src/ por scripts/gerar-js.mjs. Não edite: mude o src e rode `pnpm build:js`.
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Tag } from './Tag.js';
import { formatarTempoRelativo } from './tempo.js';
/** O convite ainda vale? Os contratos não trazem a situação: o convite pendente vale até o `expiraEm`. */
export function conviteExpirado(expiraEm, agora = new Date()) {
    return Date.parse(expiraEm) <= agora.getTime();
}
export const TEXTOS_SITUACAO_CONVITE_PADRAO = {
    pendente: 'Pendente',
    expirado: 'Expirado',
    expira: (quando) => `expira ${quando}`,
    expirou: (quando) => `expirou ${quando}`,
};
/**
 * Situação de um convite na célula da tabela: a etiqueta Pendente ou Expirado e, embaixo, quando expira ou expirou. O
 * expirado pede atenção (aviso): o convite só volta a valer se alguém o reenviar.
 */
export function InviteStatus({ expiraEm, idioma = 'pt-BR', textos, agora }) {
    const t = { ...TEXTOS_SITUACAO_CONVITE_PADRAO, ...textos };
    const expirado = conviteExpirado(expiraEm, agora);
    const quando = formatarTempoRelativo(expiraEm, { agora, idioma });
    return (_jsxs("div", { className: "cr-situacao", children: [_jsx(Tag, { tom: expirado ? 'aviso' : 'padrao', children: expirado ? t.expirado : t.pendente }), _jsx("span", { className: "cr-situacao__detalhe", children: expirado ? t.expirou(quando) : t.expira(quando) })] }));
}
