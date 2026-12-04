// Gerado de src/ por scripts/gerar-js.mjs. Não edite: mude o src e rode `pnpm build:js`.
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef, useId, useState } from 'react';
import { classes } from './classes.js';
/**
 * Chave liga/desliga do kit (`.cm-switch`): `input[type="checkbox"]` com `role="switch"` e o estado escrito ao
 * lado ("Sim"/"Não", ou o par do contexto). O texto leva `aria-hidden`: o estado já é anunciado pelo `role`.
 * Dê sempre um nome: `rotulo` (`aria-label`) ou `aria-labelledby`. Aceita `ref`, que vai para o `input`.
 *
 * Controlada (`checked` + `onChange`) ou não (`defaultChecked`); o texto ao lado acompanha nos dois casos.
 * Use para ligar ou desligar um recurso; para escolher um item de uma lista, use `Checkbox`.
 */
export const Switch = forwardRef(function Switch({ rotulo, ligado = 'Sim', desligado = 'Não', className, checked, defaultChecked, onChange, ...props }, ref) {
    const [interno, setInterno] = useState(Boolean(defaultChecked));
    const ativa = checked === undefined ? interno : checked;
    function mudou(evento) {
        if (checked === undefined)
            setInterno(evento.target.checked);
        onChange?.(evento);
    }
    return (_jsxs("label", { className: classes('cm-switch', className), children: [_jsx("input", { ref: ref, type: "checkbox", role: "switch", "aria-checked": ativa, "aria-label": rotulo, checked: ativa, onChange: mudou, ...props }), _jsx("span", { "aria-hidden": "true", children: ativa ? ligado : desligado })] }));
});
/** Chave num formulário (`.cm-field`): rótulo acima, chave com o estado ao lado e dica opcional. */
export const SwitchField = forwardRef(function SwitchField({ rotulo, dica, aninhada = false, id, ...props }, ref) {
    const gerado = useId();
    const base = id ?? gerado;
    const idRotulo = `${base}-rotulo`;
    const idDica = dica ? `${base}-dica` : undefined;
    return (_jsxs("div", { className: classes('cm-field', aninhada && 'cm-field--nested'), children: [_jsx("span", { className: "cm-field__label", id: idRotulo, children: rotulo }), _jsx(Switch, { ref: ref, id: id, ...props, "aria-labelledby": idRotulo, "aria-describedby": idDica }), dica && (_jsx("span", { className: "cm-field__hint", id: idDica, children: dica }))] }));
});
