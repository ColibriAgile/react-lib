// Gerado de src/ por scripts/gerar-js.mjs. Não edite: mude o src e rode `pnpm build:js`.
import { jsx as _jsx } from "react/jsx-runtime";
import { forwardRef } from 'react';
import { classes } from './classes.js';
/**
 * Ação de linha (`.cm-icon-btn`): só o ícone, sem moldura. Ação indisponível fica desabilitada, sem sumir, para manter
 * o alinhamento das colunas. Aceita `ref`, para o app devolver o foco ao botão.
 */
export const IconButton = forwardRef(function IconButton({ rotulo, icone, perigo = false, className, type = 'button', ...props }, ref) {
    return (_jsx("button", { ref: ref, type: type, className: classes('cm-icon-btn', perigo && 'cm-icon-btn--danger', className), title: rotulo, "aria-label": rotulo, ...props, children: _jsx("i", { className: `bi ${icone}`, "aria-hidden": "true" }) }));
});
/** Grupo de ações de linha (`.cm-icon-group`), com as destrutivas por último. */
export function IconGroup({ children, rotulo }) {
    return (_jsx("div", { className: "cm-icon-group", role: "group", "aria-label": rotulo, children: children }));
}
