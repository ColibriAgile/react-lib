'use client';

import { useRef, useState, type ReactNode } from 'react';

import { Button } from './Button';
import { Dialog } from './Dialog';
import { Field, Input } from './Form';
import { Notice } from './Notice';

/** O que o diálogo devolve: o `nome` e o `email` do `ConviteNovo` dos contratos, sem os espaços das pontas. */
export interface ConviteDoFormulario {
    nome: string;
    email: string;
}

export type CampoDoConvite = keyof ConviteDoFormulario;

export interface TextosConvite {
    nome: string;
    email: string;
    /** Erro do nome curto demais (ex.: "Escreva o nome com pelo menos 2 letras."). */
    nomeCurto: (minimo: number) => string;
    /** Erro do e-mail sem o formato de e-mail. */
    emailInvalido: string;
}

export const TEXTOS_CONVITE_PADRAO: TextosConvite = {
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

function errosDoFormulario(convite: ConviteDoFormulario, t: TextosConvite): Partial<Record<CampoDoConvite, string>> {
    const erros: Partial<Record<CampoDoConvite, string>> = {};
    if (convite.nome.length < NOME_MINIMO) erros.nome = t.nomeCurto(NOME_MINIMO);
    if (!FORMATO_EMAIL.test(convite.email)) erros.email = t.emailInvalido;
    return erros;
}

export interface InviteDialogProps {
    aberto: boolean;
    /** Ex.: "Convidar operador", "Convidar pessoa". */
    titulo: string;
    /** Acima dos campos: o que o convite faz (ex.: "A pessoa recebe um e-mail com um link válido por 7 dias."). */
    descricao?: ReactNode;
    /** Abaixo do e-mail (ex.: "Só e-mails da Colibri."). */
    dicaEmail?: ReactNode;
    /**
     * Campos a mais, depois do e-mail, que o app controla e confere (ex.: o papel, no portal). O app junta o valor deles
     * ao que chega em `aoConfirmar`.
     */
    children?: ReactNode;
    rotuloConfirmar: string;
    rotuloCancelar: string;
    rotuloFechar: string;
    /** Recebe o nome e o e-mail já conferidos. */
    aoConfirmar: (convite: ConviteDoFormulario) => void;
    aoCancelar: () => void;
    enviando?: boolean;
    /** Erro da API sem campo (ex.: "Esta pessoa já tem acesso."), acima dos campos. */
    erro?: string;
    /** Erros da API por campo (o `errors` do `400`); valem até o app limpá-los no próximo envio. */
    erros?: Partial<Record<CampoDoConvite, string>>;
    textos?: Partial<TextosConvite>;
}

/**
 * Convite de uma pessoa: o nome e o e-mail, conferidos antes de chegar ao app (nome com 2 letras ou mais e e-mail com
 * formato de e-mail). Com algum erro, o 1º campo errado recebe o foco. Ao abrir de novo, os campos vêm vazios. Igual no
 * admin (operador) e no portal, que põe o papel em `children`.
 */
export function InviteDialog({
    aberto,
    titulo,
    descricao,
    dicaEmail,
    children,
    rotuloConfirmar,
    rotuloCancelar,
    rotuloFechar,
    aoConfirmar,
    aoCancelar,
    enviando = false,
    erro,
    erros,
    textos,
}: InviteDialogProps) {
    const t = { ...TEXTOS_CONVITE_PADRAO, ...textos };
    const [nome, setNome] = useState('');
    const [email, setEmail] = useState('');
    const [tentou, setTentou] = useState(false);
    const [abertoAntes, setAbertoAntes] = useState(aberto);
    const campos = useRef<HTMLDivElement>(null);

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
        const primeiro = (['nome', 'email'] as const).findIndex((campo) => encontrados[campo]);
        if (primeiro >= 0) {
            setTentou(true);
            campos.current?.querySelectorAll('input')[primeiro]?.focus();
            return;
        }
        aoConfirmar(convite);
    }

    return (
        <Dialog
            aberto={aberto}
            titulo={titulo}
            aoFechar={aoCancelar}
            rotuloFechar={rotuloFechar}
            aoEnviar={confirmar}
            rodape={
                <>
                    <Button variante="secundario" onClick={aoCancelar} disabled={enviando}>
                        {rotuloCancelar}
                    </Button>
                    <Button variante="principal" type="submit" disabled={enviando}>
                        {rotuloConfirmar}
                    </Button>
                </>
            }
        >
            <div ref={campos} className="cr-campos">
                {descricao && <p>{descricao}</p>}
                {erro && (
                    <Notice tom="perigo" bloco urgente>
                        {erro}
                    </Notice>
                )}
                <Field rotulo={t.nome} erro={mostrados.nome}>
                    {(controle) => (
                        <Input
                            {...controle}
                            value={nome}
                            onChange={(evento) => setNome(evento.target.value)}
                            maxLength={NOME_MAXIMO}
                            autoComplete="off"
                            disabled={enviando}
                        />
                    )}
                </Field>
                <Field rotulo={t.email} erro={mostrados.email} dica={dicaEmail}>
                    {(controle) => (
                        <Input
                            {...controle}
                            type="email"
                            value={email}
                            onChange={(evento) => setEmail(evento.target.value)}
                            maxLength={EMAIL_MAXIMO}
                            autoComplete="off"
                            spellCheck={false}
                            disabled={enviando}
                        />
                    )}
                </Field>
                {children}
            </div>
        </Dialog>
    );
}
