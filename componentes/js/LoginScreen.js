// Gerado de src/ por scripts/gerar-js.mjs. Não edite: mude o src e rode `pnpm build:js`.
'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useId, useRef, useState } from 'react';
import { Button } from './Button.js';
import { Field, Input } from './Form.js';
import { Notice } from './Notice.js';
import { PasswordInput } from './PasswordInput.js';
export const TEXTOS_LOGIN_PADRAO = {
    titulo: 'Entrar',
    apoio: 'Use o e-mail e a senha do seu acesso.',
    email: 'E-mail',
    senha: 'Senha',
    mostrarSenha: 'Mostrar senha',
    entrar: 'Entrar',
    entrando: 'Entrando…',
    emailVazio: 'Informe o e-mail.',
    senhaVazia: 'Informe a senha.',
    recusada: 'E-mail ou senha incorretos.',
    muitasTentativas: 'Muitas tentativas seguidas. Aguarde alguns minutos e tente de novo.',
    indisponivel: 'Não foi possível entrar agora. Tente de novo em instantes.',
};
function falhaDoStatus(status) {
    if (status === 429)
        return 'muitasTentativas';
    if (status === 400 || status === 401 || status === 403 || status === 422)
        return 'recusada';
    return 'indisponivel';
}
function navegar(href) {
    window.location.assign(href);
}
/**
 * Tela de entrada do kit (`.cm-login`), a mesma nos fronts: a marca acima do cartão, e-mail, senha e o botão
 * principal na largura do cartão. Cada app passa o logo, o nome do produto, a URL da API de login e o destino depois
 * de entrar. Campo vazio mostra o erro no próprio campo; credencial recusada mostra o aviso acima dos campos, marca os
 * 2 como inválidos e limpa a senha.
 */
export function LoginScreen({ logo, nomeProduto, api, hrefSucesso, textos, emailInicial = '', aoEntrar = navegar, }) {
    const t = { ...TEXTOS_LOGIN_PADRAO, ...textos };
    const idTitulo = useId();
    const formRef = useRef(null);
    const [email, setEmail] = useState(emailInicial);
    const [senha, setSenha] = useState('');
    const [erros, setErros] = useState({});
    const [falha, setFalha] = useState(null);
    const [enviando, setEnviando] = useState(false);
    function campo(nome) {
        return formRef.current?.elements.namedItem(nome);
    }
    useEffect(() => {
        campo(emailInicial ? 'senha' : 'email')?.focus();
        // Só ao montar: o foco inicial não acompanha o e-mail digitado.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    async function enviar(evento) {
        evento.preventDefault();
        if (enviando)
            return;
        const emailLimpo = email.trim();
        const novos = { email: emailLimpo ? undefined : t.emailVazio, senha: senha ? undefined : t.senhaVazia };
        setErros(novos);
        setFalha(null);
        if (novos.email || novos.senha) {
            campo(novos.email ? 'email' : 'senha')?.focus();
            return;
        }
        setEnviando(true);
        let resultado;
        try {
            const resposta = await fetch(api.url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Accept: 'application/json', ...api.cabecalhos },
                body: JSON.stringify({ email: emailLimpo, senha }),
                credentials: 'same-origin',
            });
            if (resposta.ok) {
                // O botão continua em "Entrando…" até a página nova abrir.
                aoEntrar(hrefSucesso);
                return;
            }
            resultado = falhaDoStatus(resposta.status);
        }
        catch {
            resultado = 'indisponivel';
        }
        setEnviando(false);
        setFalha(resultado);
        if (resultado === 'recusada') {
            setSenha('');
            campo('senha')?.focus();
        }
    }
    const recusada = falha === 'recusada';
    return (_jsx("div", { className: "cm-login", children: _jsxs("main", { className: "cm-login__area", children: [_jsxs("div", { className: "cm-login__brand", children: [_jsx("img", { src: logo, alt: "", width: 36, height: 36 }), _jsx("span", { children: nomeProduto })] }), _jsxs("form", { ref: formRef, className: "cm-panel cm-form cm-login__card", onSubmit: enviar, "aria-labelledby": idTitulo, "aria-busy": enviando || undefined, noValidate: true, children: [_jsxs("div", { children: [_jsx("h1", { className: "cm-login__title", id: idTitulo, children: t.titulo }), _jsx("p", { className: "cm-login__text", children: t.apoio })] }), falha && (_jsx(Notice, { tom: "perigo", urgente: true, bloco: true, children: t[falha] })), _jsx(Field, { rotulo: t.email, erro: erros.email, invalido: recusada, children: (controle) => (_jsx(Input, { ...controle, name: "email", type: "email", inputMode: "email", autoComplete: "username", spellCheck: false, value: email, onChange: (evento) => setEmail(evento.target.value) })) }), _jsx(Field, { rotulo: t.senha, erro: erros.senha, invalido: recusada, children: (controle) => (_jsx(PasswordInput, { ...controle, name: "senha", rotuloMostrar: t.mostrarSenha, autoComplete: "current-password", value: senha, onChange: (evento) => setSenha(evento.target.value) })) }), _jsx(Button, { variante: "principal", type: "submit", className: "cm-login__submit", disabled: enviando, children: enviando ? t.entrando : t.entrar })] })] }) }));
}
