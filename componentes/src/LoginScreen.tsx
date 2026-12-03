'use client';

import { useEffect, useId, useRef, useState, type FormEvent } from 'react';

import { Button } from './Button';
import { Field, Input } from './Form';
import { Notice } from './Notice';
import { PasswordInput } from './PasswordInput';

export interface TextosLogin {
    titulo: string;
    /** Linha de apoio abaixo do título. */
    apoio: string;
    email: string;
    senha: string;
    /** `aria-label` do botão do olho no campo da senha. */
    mostrarSenha: string;
    entrar: string;
    /** Texto do botão enquanto o pedido está em andamento. */
    entrando: string;
    emailVazio: string;
    senhaVazia: string;
    /** A API recusou o e-mail ou a senha (400, 401, 403 ou 422). */
    recusada: string;
    /** A API limitou as tentativas (429). */
    muitasTentativas: string;
    /** Sem resposta da API, ou outro erro (5xx, rede). */
    indisponivel: string;
}

export const TEXTOS_LOGIN_PADRAO: TextosLogin = {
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

export interface ApiLogin {
    /**
     * URL que recebe o `POST` com `{ "email", "senha" }` em JSON. Prefira uma rota do próprio app (BFF): ela fala com o
     * emissor de tokens, guarda o token no servidor e devolve só um cookie httpOnly. Qualquer 2xx é sucesso.
     */
    url: string;
    /** Cabeçalhos extras do pedido (ex.: o token anti-CSRF do app). */
    cabecalhos?: Readonly<Record<string, string>>;
}

export interface LoginScreenProps {
    /** Logo da marca acima do cartão, 36 px (ex.: o `src` do SVG importado pelo app). Muda entre os fronts. */
    logo: string;
    /** Nome do produto ao lado do logo (ex.: "Colibri Delivery Admin"). */
    nomeProduto: string;
    api: ApiLogin;
    /**
     * Destino depois de entrar. Se vier de um parâmetro da URL (ex.: `?voltar=`), o app confere antes que é um caminho
     * do próprio app (começa com `/` e não com `//`), para o login não virar um redirecionamento aberto.
     */
    hrefSucesso: string;
    textos?: Partial<TextosLogin>;
    emailInicial?: string;
    /**
     * Navegação depois de entrar. O padrão carrega a página de novo (`window.location.assign`), para o app montar a
     * sessão do zero, com o cookie novo.
     */
    aoEntrar?: (href: string) => void;
}

type Falha = 'recusada' | 'muitasTentativas' | 'indisponivel';

function falhaDoStatus(status: number): Falha {
    if (status === 429) return 'muitasTentativas';
    if (status === 400 || status === 401 || status === 403 || status === 422) return 'recusada';
    return 'indisponivel';
}

function navegar(href: string) {
    window.location.assign(href);
}

/**
 * Tela de entrada do kit (`.cm-login`), a mesma nos fronts: a marca acima do cartão, e-mail, senha e o botão
 * principal na largura do cartão. Cada app passa o logo, o nome do produto, a URL da API de login e o destino depois
 * de entrar. Campo vazio mostra o erro no próprio campo; credencial recusada mostra o aviso acima dos campos, marca os
 * 2 como inválidos e limpa a senha.
 */
export function LoginScreen({
    logo,
    nomeProduto,
    api,
    hrefSucesso,
    textos,
    emailInicial = '',
    aoEntrar = navegar,
}: LoginScreenProps) {
    const t = { ...TEXTOS_LOGIN_PADRAO, ...textos };
    const idTitulo = useId();
    const formRef = useRef<HTMLFormElement>(null);
    const [email, setEmail] = useState(emailInicial);
    const [senha, setSenha] = useState('');
    const [erros, setErros] = useState<{ email?: string; senha?: string }>({});
    const [falha, setFalha] = useState<Falha | null>(null);
    const [enviando, setEnviando] = useState(false);

    function campo(nome: 'email' | 'senha') {
        return formRef.current?.elements.namedItem(nome) as HTMLInputElement | null;
    }

    useEffect(() => {
        campo(emailInicial ? 'senha' : 'email')?.focus();
        // Só ao montar: o foco inicial não acompanha o e-mail digitado.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    async function enviar(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        if (enviando) return;
        const emailLimpo = email.trim();
        const novos = { email: emailLimpo ? undefined : t.emailVazio, senha: senha ? undefined : t.senhaVazia };
        setErros(novos);
        setFalha(null);
        if (novos.email || novos.senha) {
            campo(novos.email ? 'email' : 'senha')?.focus();
            return;
        }

        setEnviando(true);
        let resultado: Falha;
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
        } catch {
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

    return (
        <div className="cm-login">
            <main className="cm-login__area">
                <div className="cm-login__brand">
                    {/* `<img>` comum: o pacote não importa `next`, e o logo é um SVG de 36 px. */}
                    <img src={logo} alt="" width={36} height={36} />
                    <span>{nomeProduto}</span>
                </div>
                <form
                    ref={formRef}
                    className="cm-panel cm-form cm-login__card"
                    onSubmit={enviar}
                    aria-labelledby={idTitulo}
                    aria-busy={enviando || undefined}
                    noValidate
                >
                    <div>
                        <h1 className="cm-login__title" id={idTitulo}>
                            {t.titulo}
                        </h1>
                        <p className="cm-login__text">{t.apoio}</p>
                    </div>
                    {falha && (
                        <Notice tom="perigo" urgente bloco>
                            {t[falha]}
                        </Notice>
                    )}
                    <Field rotulo={t.email} erro={erros.email} invalido={recusada}>
                        {(controle) => (
                            <Input
                                {...controle}
                                name="email"
                                type="email"
                                inputMode="email"
                                autoComplete="username"
                                spellCheck={false}
                                value={email}
                                onChange={(evento) => setEmail(evento.target.value)}
                            />
                        )}
                    </Field>
                    <Field rotulo={t.senha} erro={erros.senha} invalido={recusada}>
                        {(controle) => (
                            <PasswordInput
                                {...controle}
                                name="senha"
                                rotuloMostrar={t.mostrarSenha}
                                autoComplete="current-password"
                                value={senha}
                                onChange={(evento) => setSenha(evento.target.value)}
                            />
                        )}
                    </Field>
                    <Button variante="principal" type="submit" className="cm-login__submit" disabled={enviando}>
                        {enviando ? t.entrando : t.entrar}
                    </Button>
                </form>
            </main>
        </div>
    );
}
