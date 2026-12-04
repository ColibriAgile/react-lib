import type { ButtonHTMLAttributes, ReactNode } from 'react';

import { classes } from './classes';

/**
 * Tons da etiqueta (`.cm-tag`). `desligada` é a opção sim/não desligada (`--off`, apagada e sem risco); `alarme` é a
 * etiqueta cheia vermelha (`--solid`), uma por lista no máximo. `entrega`, `retirada`, `mesa`, `balcao` e `ficha` são
 * os tipos do pedido: categóricos, podem se repetir em todas as linhas.
 */
export type TomEtiqueta =
    | 'padrao'
    | 'sucesso'
    | 'aviso'
    | 'perigo'
    | 'apagada'
    | 'desligada'
    | 'alarme'
    | 'entrega'
    | 'retirada'
    | 'mesa'
    | 'balcao'
    | 'ficha';

const TONS: Record<TomEtiqueta, string | undefined> = {
    padrao: undefined,
    sucesso: 'cm-tag--success',
    aviso: 'cm-tag--warning',
    perigo: 'cm-tag--danger',
    apagada: 'cm-tag--muted',
    desligada: 'cm-tag--off',
    alarme: 'cm-tag--solid',
    entrega: 'cm-tag--entrega',
    retirada: 'cm-tag--retirada',
    mesa: 'cm-tag--mesa',
    balcao: 'cm-tag--balcao',
    ficha: 'cm-tag--ficha',
};

export function classeDoTom(tom: TomEtiqueta): string {
    return classes('cm-tag', TONS[tom]);
}

export interface TagProps {
    children: ReactNode;
    tom?: TomEtiqueta;
    /** Classe do Bootstrap Icons sem o prefixo `bi ` (ex.: `bi-check-circle-fill` numa opção ligada). */
    icone?: string;
    /** Texto e números em fonte mono (`.cm-mono`), como horários e códigos. */
    mono?: boolean;
    /**
     * Detalhe que aparece ao parar o mouse na etiqueta (`title`), como a lista completa quando a etiqueta mostra "+3".
     * Complemento: o que a pessoa precisa saber vai no texto da etiqueta ou ao lado dela.
     */
    titulo?: string;
}

/** Etiqueta de estado curto (`.cm-tag`). O estado também vai no texto, nunca só na cor. */
export function Tag({ children, tom = 'padrao', icone, mono = false, titulo }: TagProps) {
    return (
        <span className={classes(classeDoTom(tom), mono && 'cm-mono')} title={titulo}>
            {icone && <i className={`bi ${icone}`} aria-hidden="true" />}
            {children}
        </span>
    );
}

/** Lista de etiquetas (`.cm-tags`). */
export function Tags({ children }: { children: ReactNode }) {
    return <div className="cm-tags">{children}</div>;
}

export interface TagFilterProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
    children: ReactNode;
    tom?: TomEtiqueta;
    /** Filtro aplicado: fundo marcado, `aria-pressed` e o ícone de limpar. */
    ativo?: boolean;
}

/**
 * Etiqueta que filtra a lista (`.cm-tag-filter`), no cabeçalho da seção, com a contagem no texto
 * (ex.: "Aguardando aprovação 3"). Clicar no filtro ativo limpa o filtro.
 */
export function TagFilter({
    children,
    tom = 'padrao',
    ativo = false,
    className,
    type = 'button',
    ...props
}: TagFilterProps) {
    return (
        <button
            type={type}
            className={classes(classeDoTom(tom), 'cm-tag-filter', ativo && 'is-active', className)}
            aria-pressed={ativo}
            {...props}
        >
            {children}
            {ativo && <i className="bi bi-x-lg" aria-hidden="true" />}
        </button>
    );
}
