// Gerado de src/ por scripts/gerar-js.mjs. Não edite: mude o src e rode `pnpm build:js`.
'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef, useState } from 'react';
import { Input } from './Form.js';
/**
 * Campo de senha com o botão do olho unido a ele (`.cm-input-group` com `.cm-btn`): o botão mostra e esconde o que foi
 * digitado, sem tirar o foco do lugar. Recebe do `Field` o `id`, o `aria-describedby` e o `aria-invalid`, como o `Input`,
 * e aceita `ref`, que vai para o campo.
 */
export const PasswordInput = forwardRef(function PasswordInput({ rotuloMostrar, ...props }, ref) {
    const [visivel, setVisivel] = useState(false);
    return (_jsxs("div", { className: "cm-input-group cr-senha", children: [_jsx(Input, { ref: ref, ...props, type: visivel ? 'text' : 'password' }), _jsx("button", { type: "button", className: "cm-btn cr-senha__olho", "aria-label": rotuloMostrar, title: rotuloMostrar, "aria-pressed": visivel, "aria-controls": props.id, onClick: () => setVisivel(!visivel), children: _jsx("i", { className: `bi ${visivel ? 'bi-eye-slash' : 'bi-eye'}`, "aria-hidden": "true" }) })] }));
});
