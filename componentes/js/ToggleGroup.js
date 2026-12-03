// Gerado de src/ por scripts/gerar-js.mjs. Não edite: mude o src e rode `pnpm build:js`.
import { jsx as _jsx } from "react/jsx-runtime";
import { ButtonGroup } from './ButtonGroup.js';
import { classes } from './classes.js';
/**
 * Grupo de alternância (`.cm-btn-group--compact` com `.cm-btn--toggle`): uma opção ativa por vez, em fundo azul-claro,
 * com `aria-pressed`. Serve para trocar de vista ou de aba dentro da página.
 */
export function ToggleGroup({ rotulo, opcoes, valor, aoMudar, className }) {
    return (_jsx(ButtonGroup, { rotulo: rotulo, compacto: true, className: className, children: opcoes.map((opcao) => {
            const ativa = opcao.valor === valor;
            return (_jsx("button", { type: "button", className: classes('cm-btn', 'cm-btn--toggle', ativa && 'is-active'), "aria-pressed": ativa, onClick: () => aoMudar(opcao.valor), children: opcao.rotulo }, opcao.valor));
        }) }));
}
