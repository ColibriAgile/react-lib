// Gerado de src/ por scripts/gerar-js.mjs. Não edite: mude o src e rode `pnpm build:js`.
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { classes } from './classes.js';
/** Estado vazio (`.cm-empty`): ícone e uma frase. Sem o dado real, é ele que diz o que falta, nunca dado inventado. */
export function EmptyState({ titulo, texto, icone = 'bi-inbox', tom = 'neutro' }) {
    return (_jsxs("div", { className: classes('cm-empty', tom === 'sucesso' && 'cm-empty--success', tom === 'perigo' && 'cm-empty--danger'), children: [_jsx("i", { className: `bi ${icone}`, "aria-hidden": "true" }), _jsxs("div", { children: [_jsx("strong", { children: titulo }), texto && _jsx("span", { children: texto })] })] }));
}
/** Carregamento: `bi-arrow-repeat` girando (`.cm-spin`) no lugar do estado vazio, com `role="status"`. */
export function Loading({ rotulo }) {
    return (_jsxs("div", { className: "cm-empty", role: "status", children: [_jsx("i", { className: "bi bi-arrow-repeat cm-spin", "aria-hidden": "true" }), _jsx("div", { children: _jsx("strong", { children: rotulo }) })] }));
}
