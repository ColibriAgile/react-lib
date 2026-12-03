// Gerado de src/ por scripts/gerar-js.mjs. Não edite: mude o src e rode `pnpm build:js`.
'use client';
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useEffect, useId, useRef } from 'react';
import { Button } from './Button.js';
import { classes } from './classes.js';
import { Notice } from './Notice.js';
const FOCO_INICIAL = [
    '[data-foco-inicial]',
    '.cm-dialog__body input:not([disabled]):not([type="hidden"])',
    '.cm-dialog__body select:not([disabled])',
    '.cm-dialog__body textarea:not([disabled])',
    '.cm-dialog__foot .cm-btn--primary',
];
/** Foco inicial do kit: o elemento com `data-foco-inicial`; senão o 1º campo; sem campos, o botão principal. */
function focarInicio(dialogo) {
    for (const seletor of FOCO_INICIAL) {
        const alvo = dialogo.querySelector(seletor);
        if (alvo) {
            alvo.focus();
            return;
        }
    }
}
function abrir(dialogo) {
    if (dialogo.open)
        return;
    if (typeof dialogo.showModal === 'function')
        dialogo.showModal();
    else
        dialogo.setAttribute('open', '');
    focarInicio(dialogo);
}
function fechar(dialogo) {
    if (!dialogo.open)
        return;
    if (typeof dialogo.close === 'function')
        dialogo.close();
    else
        dialogo.removeAttribute('open');
}
/**
 * Diálogo do kit (`.cm-dialog`) sobre o `<dialog>` nativo em modo modal: o navegador prende o Tab dentro dele e
 * devolve o foco a quem abriu. Ao abrir, o foco vai ao 1º campo ou, sem campos, ao botão principal (ou ao elemento com
 * `data-foco-inicial`). Esc cancela. Prefira resolver no próprio conteúdo antes de abrir um diálogo.
 *
 * A largura, a altura máxima com o corpo rolando e o fundo escurecido vêm do `react-components.css` do pacote.
 */
export function Dialog({ aberto, titulo, aoFechar, rotuloFechar, children, rodape, aoEnviar, largura = 'media', }) {
    const ref = useRef(null);
    const idTitulo = useId();
    useEffect(() => {
        const dialogo = ref.current;
        if (!dialogo)
            return;
        if (aberto)
            abrir(dialogo);
        else
            fechar(dialogo);
    }, [aberto]);
    function aoCancelar(evento) {
        evento.preventDefault();
        aoFechar();
    }
    function enviar(evento) {
        evento.preventDefault();
        aoEnviar?.();
    }
    const partes = (_jsxs(_Fragment, { children: [_jsxs("div", { className: "cm-dialog__head", children: [_jsx("button", { type: "button", className: "cm-dialog__close", "aria-label": rotuloFechar, onClick: aoFechar, children: "\u00D7" }), _jsx("h2", { className: "cm-dialog__title", id: idTitulo, children: titulo })] }), _jsx("div", { className: "cm-dialog__body", children: children }), rodape && _jsx("div", { className: "cm-dialog__foot", children: rodape })] }));
    return (_jsx("dialog", { ref: ref, className: classes('cm-dialog', largura !== 'media' && `cr-dialog--${largura}`), "aria-labelledby": idTitulo, onCancel: aoCancelar, children: aberto &&
            (aoEnviar ? (_jsx("form", { onSubmit: enviar, noValidate: true, style: { display: 'contents' }, children: partes })) : (partes)) }));
}
/**
 * Confirmação em dois passos, para ação destrutiva (excluir, zerar, cancelar um pedido): o diálogo nomeia o alvo, e o
 * principal (à direita, com o foco) confirma. Nunca o `confirm()` do navegador.
 */
export function ConfirmDialog({ aberto, titulo, children, rotuloConfirmar, rotuloCancelar, rotuloFechar, aoConfirmar, aoCancelar, enviando = false, erro, }) {
    return (_jsxs(Dialog, { aberto: aberto, titulo: titulo, aoFechar: aoCancelar, rotuloFechar: rotuloFechar, largura: "pequena", rodape: _jsxs(_Fragment, { children: [_jsx(Button, { variante: "secundario", onClick: aoCancelar, disabled: enviando, children: rotuloCancelar }), _jsx(Button, { variante: "principal", onClick: aoConfirmar, disabled: enviando, children: rotuloConfirmar })] }), children: [children, erro && (_jsx(Notice, { tom: "perigo", bloco: true, urgente: true, children: erro }))] }));
}
