// Gerado de src/ por scripts/gerar-js.mjs. Não edite: mude o src e rode `pnpm build:js`.
import { jsx as _jsx } from "react/jsx-runtime";
import { classes } from './classes.js';
/**
 * Grupo de botões do kit (`.cm-btn-group`): bordas compartilhadas, largura mínima igual e o principal na extremidade
 * direita. Botões de grupo não levam ícone.
 */
export function ButtonGroup({ children, rotulo, compacto = false, className }) {
    return (_jsx("div", { className: classes('cm-btn-group', compacto && 'cm-btn-group--compact', className), role: "group", "aria-label": rotulo, children: children }));
}
