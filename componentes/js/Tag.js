// Gerado de src/ por scripts/gerar-js.mjs. Não edite: mude o src e rode `pnpm build:js`.
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { classes } from './classes.js';
const TONS = {
    padrao: undefined,
    sucesso: 'cm-tag--success',
    aviso: 'cm-tag--warning',
    perigo: 'cm-tag--danger',
    apagada: 'cm-tag--muted',
    desligada: 'cm-tag--off',
    alarme: 'cm-tag--solid',
    entrega: 'cm-tag--entrega',
    retirada: 'cm-tag--retirada',
    mesa: 'cm-tag--mesa',
    balcao: 'cm-tag--balcao',
    ficha: 'cm-tag--ficha',
};
export function classeDoTom(tom) {
    return classes('cm-tag', TONS[tom]);
}
/** Etiqueta de estado curto (`.cm-tag`). O estado também vai no texto, nunca só na cor. */
export function Tag({ children, tom = 'padrao', icone, mono = false, titulo }) {
    return (_jsxs("span", { className: classes(classeDoTom(tom), mono && 'cm-mono'), title: titulo, children: [icone && _jsx("i", { className: `bi ${icone}`, "aria-hidden": "true" }), children] }));
}
/** Lista de etiquetas (`.cm-tags`). */
export function Tags({ children }) {
    return _jsx("div", { className: "cm-tags", children: children });
}
/**
 * Etiqueta que filtra a lista (`.cm-tag-filter`), no cabeçalho da seção, com a contagem no texto
 * (ex.: "Aguardando aprovação 3"). Clicar no filtro ativo limpa o filtro.
 */
export function TagFilter({ children, tom = 'padrao', ativo = false, className, type = 'button', ...props }) {
    return (_jsxs("button", { type: type, className: classes(classeDoTom(tom), 'cm-tag-filter', ativo && 'is-active', className), "aria-pressed": ativo, ...props, children: [children, ativo && _jsx("i", { className: "bi bi-x-lg", "aria-hidden": "true" })] }));
}
