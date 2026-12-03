// Gerado de src/ por scripts/gerar-js.mjs. Não edite: mude o src e rode `pnpm build:js`.
import { jsx as _jsx } from "react/jsx-runtime";
import { forwardRef } from 'react';
import { classes } from './classes.js';
const VARIANTES = {
    principal: 'cm-btn--primary',
    secundario: undefined,
    perigoTexto: 'cm-btn--danger-text',
};
/**
 * Botão do kit (`.cm-btn`). Botões lado a lado ficam sempre num `ButtonGroup` (regra dos botões adjacentes). Aceita
 * `ref`, para o app devolver o foco ao botão.
 */
export const Button = forwardRef(function Button({ variante, tamanho = 'normal', className, type = 'button', ...props }, ref) {
    const classe = classes('cm-btn', VARIANTES[variante], tamanho === 'pequeno' && 'cm-btn--sm', className);
    return _jsx("button", { ref: ref, type: type, className: classe, ...props });
});
