// Gerado de src/ por scripts/gerar-js.mjs. Não edite: mude o src e rode `pnpm build:js`.
'use client';
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useRef, useState } from 'react';
import { Button } from './Button.js';
import { Dialog } from './Dialog.js';
import { Field, Textarea } from './Form.js';
import { Notice } from './Notice.js';
export const TEXTOS_MOTIVO_PADRAO = {
    curto: (minimo) => `Escreva o motivo com pelo menos ${minimo} caracteres.`,
    contador: (atual, maximo) => `${atual}/${maximo}`,
};
/**
 * Confirmação de uma ação que exige motivo, como suspender ou devolver uma loja: a pergunta, o campo do motivo com o
 * contador e Cancelar e o principal no rodapé. Enter não envia (o campo tem várias linhas); o principal envia. Motivo
 * curto demais não chega ao app: o erro aparece no campo, que recebe o foco. Ao abrir de novo, o campo vem vazio.
 */
export function ReasonDialog({ aberto, titulo, children, rotuloMotivo, dica, minimo = 10, maximo = 500, rotuloConfirmar, rotuloCancelar, rotuloFechar, aoConfirmar, aoCancelar, enviando = false, erro, textos, }) {
    const t = { ...TEXTOS_MOTIVO_PADRAO, ...textos };
    const [motivo, setMotivo] = useState('');
    const [tentou, setTentou] = useState(false);
    const [abertoAntes, setAbertoAntes] = useState(aberto);
    const campo = useRef(null);
    // Ao abrir de novo, o campo volta vazio. Ajuste durante a renderização, sem efeito (padrão do React para estado
    // que depende de uma prop).
    if (aberto !== abertoAntes) {
        setAbertoAntes(aberto);
        if (aberto) {
            setMotivo('');
            setTentou(false);
        }
    }
    const texto = motivo.trim();
    const curto = texto.length < minimo;
    function confirmar() {
        if (curto) {
            setTentou(true);
            campo.current?.focus();
            return;
        }
        aoConfirmar(texto);
    }
    return (_jsx(Dialog, { aberto: aberto, titulo: titulo, aoFechar: aoCancelar, rotuloFechar: rotuloFechar, aoEnviar: confirmar, rodape: _jsxs(_Fragment, { children: [_jsx(Button, { variante: "secundario", onClick: aoCancelar, disabled: enviando, children: rotuloCancelar }), _jsx(Button, { variante: "principal", type: "submit", disabled: enviando, children: rotuloConfirmar })] }), children: _jsxs("div", { className: "cr-campos", children: [_jsx("p", { children: children }), erro && (_jsx(Notice, { tom: "perigo", bloco: true, urgente: true, children: erro })), _jsx(Field, { rotulo: rotuloMotivo, erro: tentou && curto ? t.curto(minimo) : undefined, dica: _jsxs(_Fragment, { children: [dica && _jsxs("span", { children: [dica, " "] }), _jsx("span", { className: "cr-contador", children: t.contador(motivo.length, maximo) })] }), children: (controle) => (_jsx(Textarea, { ...controle, ref: campo, rows: 4, maxLength: maximo, value: motivo, onChange: (evento) => setMotivo(evento.target.value), disabled: enviando })) })] }) }));
}
