// Gerado de src/ por scripts/gerar-js.mjs. Não edite: mude o src e rode `pnpm build:js`.
import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useId } from 'react';
import { classes } from './classes.js';
import { Checkbox, CheckList } from './Form.js';
/**
 * Várias opções marcáveis com um rótulo só, como um campo: as formas de pagamento e as bandeiras, os escopos de um
 * sistema conectado e os eventos de um webhook. A dica e o erro ficam associados ao grupo por `aria-describedby`.
 */
export function CheckboxGroup({ rotulo, opcoes, valores, aoMudar, dica, erro, variante = 'lista', desabilitado = false, }) {
    const id = useId();
    const idDica = dica ? `${id}-dica` : undefined;
    const idErro = erro ? `${id}-erro` : undefined;
    const descricao = [idErro, idDica].filter(Boolean).join(' ') || undefined;
    function alternar(valor, marcar) {
        aoMudar(opcoes
            .filter((opcao) => (opcao.valor === valor ? marcar : valores.includes(opcao.valor)))
            .map((opcao) => opcao.valor));
    }
    return (_jsxs("div", { className: classes('cm-field', erro && 'is-invalid'), role: "group", "aria-labelledby": `${id}-rotulo`, "aria-describedby": descricao, children: [_jsx("span", { className: "cm-field__label", id: `${id}-rotulo`, children: rotulo }), variante === 'lista' ? (_jsx(CheckList, { children: opcoes.map((opcao) => (_jsx(Checkbox, { rotulo: opcao.descricao ? (_jsxs(_Fragment, { children: [opcao.rotulo, _jsx("span", { className: "cr-opcao__descricao", children: opcao.descricao })] })) : (opcao.rotulo), checked: valores.includes(opcao.valor), disabled: desabilitado || opcao.desabilitada, onChange: (evento) => alternar(opcao.valor, evento.target.checked) }, opcao.valor))) })) : (_jsx("div", { className: "cm-btn-group cm-btn-group--compact cm-toggles cr-alternancia", children: opcoes.map((opcao) => (_jsxs("label", { className: "cm-btn cm-toggle", children: [_jsx("input", { type: "checkbox", className: "cm-toggle__input", checked: valores.includes(opcao.valor), disabled: desabilitado || opcao.desabilitada, onChange: (evento) => alternar(opcao.valor, evento.target.checked) }), opcao.rotulo] }, opcao.valor))) })), dica && (_jsx("span", { className: "cm-field__hint", id: idDica, children: dica })), erro && (_jsx("div", { className: "cm-field__error", id: idErro, children: _jsx("span", { children: erro }) }))] }));
}
