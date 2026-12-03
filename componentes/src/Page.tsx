import { Fragment, useId, type ElementType, type ReactNode } from 'react';

import { classes } from './classes';

export interface ToolbarProps {
    /** Lado esquerdo: busca (`SearchInput`), grupo de alternância ou texto curto de contexto. */
    children?: ReactNode;
    /** Lado direito (`.cm-toolbar__end`): faixa de estado (`Notice`) e grupo de ações (`ButtonGroup`). */
    fim?: ReactNode;
}

/** Primeira linha da página (`.cm-toolbar`). A página não repete o título: a barra superior já nomeia a tarefa. */
export function Toolbar({ children, fim }: ToolbarProps) {
    return (
        <div className="cm-toolbar">
            {children}
            {fim && <div className="cm-toolbar__end">{fim}</div>}
        </div>
    );
}

/** Texto curto de contexto à esquerda da barra (`.cm-section__hint--toolbar`), no lugar da busca. */
export function ToolbarHint({ children }: { children: ReactNode }) {
    return <span className="cm-section__hint cm-section__hint--toolbar">{children}</span>;
}

export interface SectionProps {
    titulo: string;
    /** Quantidade de itens, ao lado do título (`.cm-section__count`). */
    contagem?: number | string;
    /** À direita do cabeçalho (`.cm-section__tools`): filtros (`TagFilter`), etiquetas de resumo ou um botão pequeno. */
    ferramentas?: ReactNode;
    /** Linha de apoio abaixo do título (`.cm-section__hint`). */
    dica?: ReactNode;
    /** Nível do título; 2 por padrão. */
    nivel?: 2 | 3 | 4;
    /** `id` do contêiner, para outra página rolar até o grupo. */
    id?: string;
    children: ReactNode;
}

/**
 * Seção da página (`<section>` com `.cm-section__head`): título, contagem e ferramentas. Numa página de configurações,
 * cada grupo é uma seção com um único `FormPanel` e o Salvar do grupo no fim.
 */
export function Section({ titulo, contagem, ferramentas, dica, nivel = 2, id, children }: SectionProps) {
    const idTitulo = useId();
    const Titulo = `h${nivel}` as ElementType;
    return (
        <section id={id} aria-labelledby={idTitulo}>
            <div className="cm-section__head">
                <Titulo className="cm-section__title" id={idTitulo}>
                    {titulo}
                </Titulo>
                {contagem !== undefined && <span className="cm-section__count">{contagem}</span>}
                {ferramentas && <div className="cm-section__tools">{ferramentas}</div>}
            </div>
            {dica && <p className="cm-section__hint">{dica}</p>}
            {children}
        </section>
    );
}

export interface PanelProps {
    children: ReactNode;
    className?: string;
}

/** Superfície do kit (`.cm-panel`). */
export function Panel({ children, className }: PanelProps) {
    return <div className={classes('cm-panel', className)}>{children}</div>;
}

export interface PairsProps {
    itens: ReadonlyArray<{ rotulo: string; valor: ReactNode; mono?: boolean }>;
}

/** Pares rótulo e valor (`.cm-pairs`, um `<dl>`), dentro de um bloco com título; nunca soltos numa grade. */
export function Pairs({ itens }: PairsProps) {
    return (
        <dl className="cm-pairs">
            {itens.map((item) => (
                <Fragment key={item.rotulo}>
                    <dt>{item.rotulo}</dt>
                    <dd className={item.mono ? 'cm-mono' : undefined}>{item.valor}</dd>
                </Fragment>
            ))}
        </dl>
    );
}
