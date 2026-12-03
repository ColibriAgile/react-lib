'use client';

import { useRef, useState, type ReactNode } from 'react';

import { Button } from './Button';
import { Field, FormActions, FormPanel } from './Form';
import { Notice } from './Notice';
import { PasswordInput } from './PasswordInput';

/** O que o formulário devolve: o `TrocaSenha` dos contratos. */
export interface TrocaDeSenha {
    senhaAtual: string;
    novaSenha: string;
}

export type CampoDaSenha = keyof TrocaDeSenha;

export interface TextosTrocaSenha {
    senhaAtual: string;
    novaSenha: string;
    confirmacao: string;
    dicaNova: (minimo: number) => ReactNode;
    atualVazia: string;
    curta: (minimo: number) => string;
    diferentes: string;
    /** `aria-label` do botão do olho. */
    mostrar: string;
    enviar: string;
}

export const TEXTOS_TROCA_SENHA_PADRAO: TextosTrocaSenha = {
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

type Campo = 'senhaAtual' | 'novaSenha' | 'confirmacao';
const ORDEM: readonly Campo[] = ['senhaAtual', 'novaSenha', 'confirmacao'];

export interface ChangePasswordFormProps {
    aoEnviar: (troca: TrocaDeSenha) => void;
    enviando?: boolean;
    /** Erro da API sem campo, acima dos campos. */
    erro?: string;
    /** Erros da API por campo (ex.: senha atual errada, nova senha vazada); valem até o app limpá-los. */
    erros?: Partial<Record<CampoDaSenha, string>>;
    /** Os limites do `TrocaSenha` dos contratos por padrão. */
    minimo?: number;
    maximo?: number;
    textos?: Partial<TextosTrocaSenha>;
}

/**
 * Troca da senha, igual no admin e no portal: a senha atual, a nova e a repetição, cada uma com o botão do olho. Senha
 * curta ou repetição diferente não chegam ao app; o 1º campo errado recebe o foco. Depois de trocar, o app avisa e
 * remonta o formulário (`key`) para limpar os campos. A API encerra as outras sessões.
 */
export function ChangePasswordForm({
    aoEnviar,
    enviando = false,
    erro,
    erros,
    minimo = 12,
    maximo = 128,
    textos,
}: ChangePasswordFormProps) {
    const t = { ...TEXTOS_TROCA_SENHA_PADRAO, ...textos };
    const [valores, setValores] = useState<Record<Campo, string>>({ senhaAtual: '', novaSenha: '', confirmacao: '' });
    const [tentou, setTentou] = useState(false);
    const campos = useRef<HTMLDivElement>(null);

    function errosLocais(): Partial<Record<Campo, string>> {
        const encontrados: Partial<Record<Campo, string>> = {};
        if (valores.senhaAtual === '') encontrados.senhaAtual = t.atualVazia;
        if (valores.novaSenha.length < minimo) encontrados.novaSenha = t.curta(minimo);
        else if (valores.confirmacao !== valores.novaSenha) encontrados.confirmacao = t.diferentes;
        return encontrados;
    }

    const locais = tentou ? errosLocais() : {};
    const mostrados: Partial<Record<Campo, string>> = {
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

    function campo(nome: Campo, rotulo: string, autoComplete: string, dica?: ReactNode) {
        return (
            <Field rotulo={rotulo} dica={dica} erro={mostrados[nome]}>
                {(controle) => (
                    <PasswordInput
                        {...controle}
                        rotuloMostrar={t.mostrar}
                        autoComplete={autoComplete}
                        maxLength={maximo}
                        value={valores[nome]}
                        onChange={(evento) => setValores({ ...valores, [nome]: evento.target.value })}
                        disabled={enviando}
                    />
                )}
            </Field>
        );
    }

    return (
        <FormPanel aoEnviar={enviar}>
            {erro && (
                <Notice tom="perigo" bloco urgente>
                    {erro}
                </Notice>
            )}
            <div ref={campos} style={{ display: 'contents' }}>
                {campo('senhaAtual', t.senhaAtual, 'current-password')}
                {campo('novaSenha', t.novaSenha, 'new-password', t.dicaNova(minimo))}
                {campo('confirmacao', t.confirmacao, 'new-password')}
            </div>
            <FormActions>
                <Button variante="principal" type="submit" disabled={enviando}>
                    {t.enviar}
                </Button>
            </FormActions>
        </FormPanel>
    );
}
