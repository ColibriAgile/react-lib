// Gerado de src/ por scripts/gerar-js.mjs. Não edite: mude o src e rode `pnpm build:js`.
'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { Button } from './Button.js';
import { CopyableCode, CopyButton } from './CopyButton.js';
import { Field } from './Form.js';
import { OneTimeCodeInput } from './MaskedInputs.js';
import { Notice } from './Notice.js';
import { QrCode } from './QrCode.js';
export const TEXTOS_DUAS_ETAPAS_PADRAO = {
    instrucao: 'Leia o QR code com o app autenticador do celular (Google Authenticator, Microsoft Authenticator ou outro).',
    rotuloQr: 'QR code para o app autenticador',
    semLeitor: 'Não consegue ler o QR code? Digite este segredo no app:',
    copiarSegredo: 'Copiar o segredo',
    codigo: 'Código do app',
    dicaCodigo: 'Os 6 números que o app mostra agora.',
    codigoIncompleto: 'Digite os 6 números do app.',
    ativar: 'Ativar',
};
/** O segredo em grupos de 4 (ex.: `JBSW Y3DP EHPK 3PXP`), para digitar à mão sem se perder. */
export function formatarSegredo(segredo) {
    return segredo.replace(/\s+/g, '').replace(/(.{4})(?=.)/g, '$1 ');
}
/**
 * Ativação das duas etapas, igual no admin e no portal: o QR code do app autenticador, com o segredo ao lado para quem
 * não consegue ler, e o campo do 1º código, que confirma. Código incompleto não chega ao app. Depois da confirmação, o
 * app mostra os códigos de recuperação (`RecoveryCodes`).
 */
export function TwoFactorSetup({ otpauthUri, segredo, aoConfirmar, enviando = false, erro, textos, textosCopiar, }) {
    const t = { ...TEXTOS_DUAS_ETAPAS_PADRAO, ...textos };
    const [codigo, setCodigo] = useState('');
    const [tentou, setTentou] = useState(false);
    const incompleto = !/^\d{6}$/.test(codigo);
    function confirmar(evento) {
        evento.preventDefault();
        if (incompleto) {
            setTentou(true);
            evento.currentTarget.querySelector('input')?.focus();
            return;
        }
        aoConfirmar(codigo);
    }
    return (_jsxs("div", { className: "cr-duas-etapas", children: [_jsx("p", { children: t.instrucao }), _jsxs("div", { className: "cr-duas-etapas__leitura", children: [_jsx(QrCode, { valor: otpauthUri, rotulo: t.rotuloQr }), _jsxs("div", { className: "cm-qr__text", children: [_jsx("span", { children: t.semLeitor }), _jsx(CopyableCode, { valor: formatarSegredo(segredo), copiar: segredo, textos: { copiar: t.copiarSegredo, ...textosCopiar } })] })] }), _jsxs("form", { className: "cr-duas-etapas__confirmacao", onSubmit: confirmar, noValidate: true, children: [erro && (_jsx(Notice, { tom: "perigo", bloco: true, urgente: true, children: erro })), _jsx(Field, { rotulo: t.codigo, dica: t.dicaCodigo, erro: tentou && incompleto ? t.codigoIncompleto : undefined, children: (controle) => (_jsx(OneTimeCodeInput, { ...controle, valor: codigo, aoMudar: setCodigo, disabled: enviando })) }), _jsx(Button, { variante: "principal", type: "submit", disabled: enviando, children: t.ativar })] })] }));
}
export const TEXTOS_CODIGOS_RECUPERACAO_PADRAO = {
    aviso: 'Guarde estes códigos num lugar seguro. Cada um entra uma vez sem o celular, e eles não aparecem de novo.',
    rotuloLista: 'Códigos de recuperação',
    copiar: 'Copiar os códigos',
};
/**
 * Os códigos de recuperação, mostrados uma única vez depois de ativar as duas etapas: o aviso, os códigos em duas
 * colunas, em fonte mono, e o botão que copia todos, um por linha.
 */
export function RecoveryCodes({ codigos, textos, textosCopiar }) {
    const t = { ...TEXTOS_CODIGOS_RECUPERACAO_PADRAO, ...textos };
    return (_jsxs("div", { className: "cr-codigos", children: [_jsx(Notice, { tom: "aviso", bloco: true, children: t.aviso }), _jsx("ul", { className: "cr-codigos__lista", "aria-label": t.rotuloLista, children: codigos.map((codigo) => (_jsx("li", { children: codigo }, codigo))) }), _jsx(CopyButton, { texto: codigos.join('\n'), textos: { copiar: t.copiar, ...textosCopiar } })] }));
}
