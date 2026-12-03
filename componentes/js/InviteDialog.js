// Gerado de src/ por scripts/gerar-js.mjs. Não edite: mude o src e rode `pnpm build:js`.
'use client';
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useRef, useState } from 'react';
import { Button } from './Button.js';
import { Dialog } from './Dialog.js';
import { Field, Input } from './Form.js';
import { Notice } from './Notice.js';
export const TEXTOS_CONVITE_PADRAO = {
    nome: 'Nome',
    email: 'E-mail',
    nomeCurto: (minimo) => `Escreva o nome com pelo menos ${minimo} letras.`,
    emailInvalido: 'Escreva um e-mail completo, como nome@empresa.com.br.',
};
/** Os limites do `ConviteNovo` dos contratos. */
const NOME_MINIMO = 2;
const NOME_MAXIMO = 80;
const EMAIL_MAXIMO = 120;
const FORMATO_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
function errosDoFormulario(convite, t) {
    const erros = {};
    if (convite.nome.length < NOME_MINIMO)
        erros.nome = t.nomeCurto(NOME_MINIMO);
    if (!FORMATO_EMAIL.test(convite.email))
        erros.email = t.emailInvalido;
    return erros;
}
/**
 * Convite de uma pessoa: o nome e o e-mail, conferidos antes de chegar ao app (nome com 2 letras ou mais e e-mail com
 * formato de e-mail). Com algum erro, o 1º campo errado recebe o foco. Ao abrir de novo, os campos vêm vazios. Igual no
 * admin (operador) e no portal, que põe o papel em `children`.
 */
export function InviteDialog({ aberto, titulo, descricao, dicaEmail, children, rotuloConfirmar, rotuloCancelar, rotuloFechar, aoConfirmar, aoCancelar, enviando = false, erro, erros, textos, }) {
    const t = { ...TEXTOS_CONVITE_PADRAO, ...textos };
    const [nome, setNome] = useState('');
    const [email, setEmail] = useState('');
    const [tentou, setTentou] = useState(false);
    const [abertoAntes, setAbertoAntes] = useState(aberto);
    const campos = useRef(null);
    // Ao abrir de novo, os campos voltam vazios (ajuste durante a renderização, como no ReasonDialog).
    if (aberto !== abertoAntes) {
        setAbertoAntes(aberto);
        if (aberto) {
            setNome('');
            setEmail('');
            setTentou(false);
        }
    }
    const convite = { nome: nome.trim(), email: email.trim() };
    const locais = tentou ? errosDoFormulario(convite, t) : {};
    const mostrados = { nome: erros?.nome ?? locais.nome, email: erros?.email ?? locais.email };
    function confirmar() {
        const encontrados = errosDoFormulario(convite, t);
        const primeiro = ['nome', 'email'].findIndex((campo) => encontrados[campo]);
        if (primeiro >= 0) {
            setTentou(true);
            campos.current?.querySelectorAll('input')[primeiro]?.focus();
            return;
        }
        aoConfirmar(convite);
    }
    return (_jsx(Dialog, { aberto: aberto, titulo: titulo, aoFechar: aoCancelar, rotuloFechar: rotuloFechar, aoEnviar: confirmar, rodape: _jsxs(_Fragment, { children: [_jsx(Button, { variante: "secundario", onClick: aoCancelar, disabled: enviando, children: rotuloCancelar }), _jsx(Button, { variante: "principal", type: "submit", disabled: enviando, children: rotuloConfirmar })] }), children: _jsxs("div", { ref: campos, className: "cr-campos", children: [descricao && _jsx("p", { children: descricao }), erro && (_jsx(Notice, { tom: "perigo", bloco: true, urgente: true, children: erro })), _jsx(Field, { rotulo: t.nome, erro: mostrados.nome, children: (controle) => (_jsx(Input, { ...controle, value: nome, onChange: (evento) => setNome(evento.target.value), maxLength: NOME_MAXIMO, autoComplete: "off", disabled: enviando })) }), _jsx(Field, { rotulo: t.email, erro: mostrados.email, dica: dicaEmail, children: (controle) => (_jsx(Input, { ...controle, type: "email", value: email, onChange: (evento) => setEmail(evento.target.value), maxLength: EMAIL_MAXIMO, autoComplete: "off", spellCheck: false, disabled: enviando })) }), children] }) }));
}
