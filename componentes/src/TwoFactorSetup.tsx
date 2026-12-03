'use client';

import { useState, type FormEvent, type ReactNode } from 'react';

import { Button } from './Button';
import { CopyableCode, CopyButton, type TextosCopiar } from './CopyButton';
import { Field } from './Form';
import { OneTimeCodeInput } from './MaskedInputs';
import { Notice } from './Notice';
import { QrCode } from './QrCode';

// ----------------------------------------------------------------------------------------------- Ativar duas etapas

export interface TextosDuasEtapas {
    /** Acima do QR code. */
    instrucao: ReactNode;
    /** `aria-label` do QR code. */
    rotuloQr: string;
    /** Ao lado do QR code, antes do segredo. */
    semLeitor: string;
    copiarSegredo: string;
    codigo: string;
    dicaCodigo: string;
    /** Erro do código com menos de 6 dígitos. */
    codigoIncompleto: string;
    ativar: string;
}

export const TEXTOS_DUAS_ETAPAS_PADRAO: TextosDuasEtapas = {
    instrucao:
        'Leia o QR code com o app autenticador do celular (Google Authenticator, Microsoft Authenticator ou outro).',
    rotuloQr: 'QR code para o app autenticador',
    semLeitor: 'Não consegue ler o QR code? Digite este segredo no app:',
    copiarSegredo: 'Copiar o segredo',
    codigo: 'Código do app',
    dicaCodigo: 'Os 6 números que o app mostra agora.',
    codigoIncompleto: 'Digite os 6 números do app.',
    ativar: 'Ativar',
};

/** O segredo em grupos de 4 (ex.: `JBSW Y3DP EHPK 3PXP`), para digitar à mão sem se perder. */
export function formatarSegredo(segredo: string): string {
    return segredo.replace(/\s+/g, '').replace(/(.{4})(?=.)/g, '$1 ');
}

export interface TwoFactorSetupProps {
    /** O `otpauthUri` do `DuasEtapasInicio`. */
    otpauthUri: string;
    /** O `segredo` do `DuasEtapasInicio`, para digitar à mão. */
    segredo: string;
    /** Recebe o código de 6 dígitos (o `CodigoDuasEtapas`), para a confirmação. */
    aoConfirmar: (codigo: string) => void;
    enviando?: boolean;
    /** Erro da API (ex.: "Código errado. Confira a hora do celular e tente de novo."), acima do campo. */
    erro?: string;
    textos?: Partial<TextosDuasEtapas>;
    textosCopiar?: Partial<TextosCopiar>;
}

/**
 * Ativação das duas etapas, igual no admin e no portal: o QR code do app autenticador, com o segredo ao lado para quem
 * não consegue ler, e o campo do 1º código, que confirma. Código incompleto não chega ao app. Depois da confirmação, o
 * app mostra os códigos de recuperação (`RecoveryCodes`).
 */
export function TwoFactorSetup({
    otpauthUri,
    segredo,
    aoConfirmar,
    enviando = false,
    erro,
    textos,
    textosCopiar,
}: TwoFactorSetupProps) {
    const t = { ...TEXTOS_DUAS_ETAPAS_PADRAO, ...textos };
    const [codigo, setCodigo] = useState('');
    const [tentou, setTentou] = useState(false);
    const incompleto = !/^\d{6}$/.test(codigo);

    function confirmar(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        if (incompleto) {
            setTentou(true);
            evento.currentTarget.querySelector('input')?.focus();
            return;
        }
        aoConfirmar(codigo);
    }

    return (
        <div className="cr-duas-etapas">
            <p>{t.instrucao}</p>
            <div className="cr-duas-etapas__leitura">
                <QrCode valor={otpauthUri} rotulo={t.rotuloQr} />
                <div className="cm-qr__text">
                    <span>{t.semLeitor}</span>
                    <CopyableCode
                        valor={formatarSegredo(segredo)}
                        copiar={segredo}
                        textos={{ copiar: t.copiarSegredo, ...textosCopiar }}
                    />
                </div>
            </div>
            <form className="cr-duas-etapas__confirmacao" onSubmit={confirmar} noValidate>
                {erro && (
                    <Notice tom="perigo" bloco urgente>
                        {erro}
                    </Notice>
                )}
                <Field
                    rotulo={t.codigo}
                    dica={t.dicaCodigo}
                    erro={tentou && incompleto ? t.codigoIncompleto : undefined}
                >
                    {(controle) => (
                        <OneTimeCodeInput {...controle} valor={codigo} aoMudar={setCodigo} disabled={enviando} />
                    )}
                </Field>
                <Button variante="principal" type="submit" disabled={enviando}>
                    {t.ativar}
                </Button>
            </form>
        </div>
    );
}

// ------------------------------------------------------------------------------------------ Códigos de recuperação

export interface TextosCodigosRecuperacao {
    /** O aviso acima dos códigos. */
    aviso: ReactNode;
    /** `aria-label` da lista. */
    rotuloLista: string;
    copiar: string;
}

export const TEXTOS_CODIGOS_RECUPERACAO_PADRAO: TextosCodigosRecuperacao = {
    aviso: 'Guarde estes códigos num lugar seguro. Cada um entra uma vez sem o celular, e eles não aparecem de novo.',
    rotuloLista: 'Códigos de recuperação',
    copiar: 'Copiar os códigos',
};

export interface RecoveryCodesProps {
    /** Os 10 `codigos` do `CodigosRecuperacao`. */
    codigos: readonly string[];
    textos?: Partial<TextosCodigosRecuperacao>;
    textosCopiar?: Partial<TextosCopiar>;
}

/**
 * Os códigos de recuperação, mostrados uma única vez depois de ativar as duas etapas: o aviso, os códigos em duas
 * colunas, em fonte mono, e o botão que copia todos, um por linha.
 */
export function RecoveryCodes({ codigos, textos, textosCopiar }: RecoveryCodesProps) {
    const t = { ...TEXTOS_CODIGOS_RECUPERACAO_PADRAO, ...textos };
    return (
        <div className="cr-codigos">
            <Notice tom="aviso" bloco>
                {t.aviso}
            </Notice>
            <ul className="cr-codigos__lista" aria-label={t.rotuloLista}>
                {codigos.map((codigo) => (
                    <li key={codigo}>{codigo}</li>
                ))}
            </ul>
            <CopyButton texto={codigos.join('\n')} textos={{ copiar: t.copiar, ...textosCopiar }} />
        </div>
    );
}
