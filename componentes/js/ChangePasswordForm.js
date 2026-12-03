// Gerado de src/ por scripts/gerar-js.mjs. Não edite: mude o src e rode `pnpm build:js`.
'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useRef, useState } from 'react';
import { Button } from './Button.js';
import { Field, FormActions, FormPanel } from './Form.js';
import { Notice } from './Notice.js';
import { PasswordInput } from './PasswordInput.js';
export const TEXTOS_TROCA_SENHA_PADRAO = {
    senhaAtual: 'Senha atual',
    novaSenha: 'Nova senha',
    confirmacao: 'Repita a nova senha',
    dicaNova: (minimo) => `Pelo menos ${minimo} caracteres. Senhas que já vazaram na internet são recusadas.`,
    atualVazia: 'Digite a senha atual.',
    curta: (minimo) => `A nova senha precisa de pelo menos ${minimo} caracteres.`,
    diferentes: 'As duas senhas não são iguais.',
    mostrar: 'Mostrar senha',
    enviar: 'Trocar senha',
};
const ORDEM = ['senhaAtual', 'novaSenha', 'confirmacao'];
/**
 * Troca da senha, igual no admin e no portal: a senha atual, a nova e a repetição, cada uma com o botão do olho. Senha
 * curta ou repetição diferente não chegam ao app; o 1º campo errado recebe o foco. Depois de trocar, o app avisa e
 * remonta o formulário (`key`) para limpar os campos. A API encerra as outras sessões.
 */
export function ChangePasswordForm({ aoEnviar, enviando = false, erro, erros, minimo = 12, maximo = 128, textos, }) {
    const t = { ...TEXTOS_TROCA_SENHA_PADRAO, ...textos };
    const [valores, setValores] = useState({ senhaAtual: '', novaSenha: '', confirmacao: '' });
    const [tentou, setTentou] = useState(false);
    const campos = useRef(null);
    function errosLocais() {
        const encontrados = {};
        if (valores.senhaAtual === '')
            encontrados.senhaAtual = t.atualVazia;
        if (valores.novaSenha.length < minimo)
            encontrados.novaSenha = t.curta(minimo);
        else if (valores.confirmacao !== valores.novaSenha)
            encontrados.confirmacao = t.diferentes;
        return encontrados;
    }
    const locais = tentou ? errosLocais() : {};
    const mostrados = {
        senhaAtual: erros?.senhaAtual ?? locais.senhaAtual,
        novaSenha: erros?.novaSenha ?? locais.novaSenha,
        confirmacao: locais.confirmacao,
    };
    function enviar() {
        const encontrados = errosLocais();
        const primeiro = ORDEM.findIndex((campo) => encontrados[campo]);
        if (primeiro >= 0) {
            setTentou(true);
            campos.current?.querySelectorAll('input')[primeiro]?.focus();
            return;
        }
        aoEnviar({ senhaAtual: valores.senhaAtual, novaSenha: valores.novaSenha });
    }
    function campo(nome, rotulo, autoComplete, dica) {
        return (_jsx(Field, { rotulo: rotulo, dica: dica, erro: mostrados[nome], children: (controle) => (_jsx(PasswordInput, { ...controle, rotuloMostrar: t.mostrar, autoComplete: autoComplete, maxLength: maximo, value: valores[nome], onChange: (evento) => setValores({ ...valores, [nome]: evento.target.value }), disabled: enviando })) }));
    }
    return (_jsxs(FormPanel, { aoEnviar: enviar, children: [erro && (_jsx(Notice, { tom: "perigo", bloco: true, urgente: true, children: erro })), _jsxs("div", { ref: campos, style: { display: 'contents' }, children: [campo('senhaAtual', t.senhaAtual, 'current-password'), campo('novaSenha', t.novaSenha, 'new-password', t.dicaNova(minimo)), campo('confirmacao', t.confirmacao, 'new-password')] }), _jsx(FormActions, { children: _jsx(Button, { variante: "principal", type: "submit", disabled: enviando, children: t.enviar }) })] }));
}
