'use client';

import { useEffect, useState } from 'react';

import { classes } from './classes';

export interface TextosCopiar {
    /** O botão parado (ex.: "Copiar"). */
    copiar: string;
    /** Depois de copiar, por 2 segundos (ex.: "Copiado"). */
    copiado: string;
    /** Quando o navegador não deixa copiar (ex.: página fora de HTTPS). */
    falhou: string;
}

export const TEXTOS_COPIAR_PADRAO: TextosCopiar = {
    copiar: 'Copiar',
    copiado: 'Copiado',
    falhou: 'Selecione e copie',
};

type Estado = 'parado' | 'copiado' | 'falhou';

const ICONES: Record<Estado, string> = {
    parado: 'bi-copy',
    copiado: 'bi-check2',
    falhou: 'bi-exclamation-triangle',
};

/** Quanto tempo o botão mostra "Copiado" antes de voltar. */
const DURACAO_MS = 2000;

export interface CopyButtonProps {
    /** O que vai para a área de transferência. */
    texto: string;
    /** `botao` (`.cm-btn--sm`, com o texto) por padrão; `icone` (`.cm-icon-btn`) na linha da tabela. */
    variante?: 'botao' | 'icone';
    /** O rótulo diz o que copia (ex.: "Copiar o segredo"); o que faltar fica em pt-BR. */
    textos?: Partial<TextosCopiar>;
    /** Depois de copiar, para o app registrar ou avisar. */
    aoCopiar?: () => void;
}

/**
 * Copia um texto para a área de transferência: o botão troca para "Copiado" por 2 segundos e o leitor de tela anuncia.
 * Se o navegador não deixar copiar, o botão diz para copiar à mão, e o texto ao lado precisa estar à vista para isso.
 */
export function CopyButton({ texto, variante = 'botao', textos, aoCopiar }: CopyButtonProps) {
    const t = { ...TEXTOS_COPIAR_PADRAO, ...textos };
    const [estado, setEstado] = useState<Estado>('parado');

    useEffect(() => {
        if (estado === 'parado') return;
        const espera = setTimeout(() => setEstado('parado'), DURACAO_MS);
        return () => clearTimeout(espera);
    }, [estado]);

    async function copiar() {
        try {
            await navigator.clipboard.writeText(texto);
            setEstado('copiado');
            aoCopiar?.();
        } catch {
            setEstado('falhou');
        }
    }

    const rotulo = { parado: t.copiar, copiado: t.copiado, falhou: t.falhou }[estado];
    const icone = <i className={`bi ${ICONES[estado]}`} aria-hidden="true" />;

    return (
        <>
            {variante === 'icone' ? (
                <button type="button" className="cm-icon-btn" title={rotulo} aria-label={rotulo} onClick={copiar}>
                    {icone}
                </button>
            ) : (
                <button type="button" className="cm-btn cm-btn--sm cr-copiar" onClick={copiar}>
                    {icone}
                    {rotulo}
                </button>
            )}
            <span className="cr-oculto" role="status">
                {estado === 'parado' ? '' : rotulo}
            </span>
        </>
    );
}

export interface CopyableCodeProps {
    /** O que aparece, em fonte mono (ex.: o segredo em grupos de 4, `JBSW Y3DP EHPK 3PXP`). */
    valor: string;
    /** O que vai para a área de transferência, quando difere do que aparece (ex.: o segredo sem os espaços). */
    copiar?: string;
    /** Textos do botão de copiar; o rótulo diz o que copia (ex.: "Copiar o segredo"). */
    textos?: Partial<TextosCopiar>;
    /** O texto que não cabe quebra em qualquer ponto; com `umaLinha`, rola na horizontal (ex.: um token longo). */
    umaLinha?: boolean;
}

/**
 * Valor para copiar (`.cm-code`) com o botão de copiar ao lado: o segredo do app autenticador, a chave de uma
 * integração, o endereço de um webhook. O valor é todo selecionado com um clique, para copiar à mão se preciso.
 */
export function CopyableCode({ valor, copiar, textos, umaLinha = false }: CopyableCodeProps) {
    return (
        <div className="cr-copiavel">
            <code className={classes('cm-code', umaLinha && 'cr-copiavel__linha')}>{valor}</code>
            <CopyButton texto={copiar ?? valor} textos={textos} />
        </div>
    );
}
