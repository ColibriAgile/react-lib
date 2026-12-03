import type { CSSProperties, ReactNode } from 'react';

import { classes } from './classes';

export interface ColunaTabela<T> {
    /** Identifica a coluna na ordenação. */
    chave: string;
    titulo: string;
    /** Largura na grade (`--cm-cols`), ex.: `minmax(180px, 1.6fr)`, `96px`. A coluna de ações tem largura fixa. */
    largura: string;
    celula: (item: T) => ReactNode;
    /** Coluna descritiva (nome): `.cm-cell--main`, sem rótulo na tela estreita. */
    principal?: boolean;
    /** Coluna numérica (código, quantidade, valor): título e valor à direita (`.cm-cell--end`). */
    numerica?: boolean;
    /** Coluna de ações de linha (`.cm-cell--actions`), com `IconGroup`. */
    acoes?: boolean;
    /** Números, datas e horários em fonte mono (`.cm-mono`). */
    mono?: boolean;
    /** O cabeçalho vira o botão de ordenar (`.cm-sort`). */
    ordenavel?: boolean;
}

export interface OrdenacaoTabela {
    coluna: string;
    direcao: 'asc' | 'desc';
}

export interface TableProps<T> {
    colunas: ReadonlyArray<ColunaTabela<T>>;
    itens: ReadonlyArray<T>;
    chave: (item: T) => string;
    /** Coluna e direção ativas; a seta aparece só nelas. */
    ordenacao?: OrdenacaoTabela;
    /** Clique no cabeçalho ordenável. O app decide a próxima direção e ordena os itens. */
    aoOrdenar?: (coluna: string) => void;
    /** Linha escolhida (`.is-selected`, fundo suave da ação). */
    selecionado?: (item: T) => boolean;
    /** Mostrado abaixo do cabeçalho quando não há itens (ex.: `EmptyState`). */
    vazio?: ReactNode;
    /** Faixa abaixo das linhas (`.cr-tabela__rodape`), no estilo do cabeçalho; ex.: a `Pagination`. */
    rodape?: ReactNode;
    className?: string;
}

function cabecalho<T>(
    coluna: ColunaTabela<T>,
    ordenacao: OrdenacaoTabela | undefined,
    aoOrdenar?: (coluna: string) => void,
) {
    const fim = coluna.numerica || coluna.acoes;
    if (!coluna.ordenavel || !aoOrdenar) {
        return (
            <span key={coluna.chave} className={fim ? 'cm-cell--end' : undefined}>
                {coluna.titulo}
            </span>
        );
    }
    const ativa = ordenacao?.coluna === coluna.chave;
    const icone = ativa ? (ordenacao?.direcao === 'desc' ? 'bi-arrow-down' : 'bi-arrow-up') : 'bi-arrow-down-up';
    return (
        <button
            key={coluna.chave}
            type="button"
            className={classes('cm-sort', ativa && 'is-active', coluna.numerica && 'cm-cell--end')}
            aria-pressed={ativa}
            onClick={() => aoOrdenar(coluna.chave)}
        >
            <span>{coluna.titulo}</span>
            <i className={`bi ${icone} cm-sort__icon`} aria-hidden="true" />
        </button>
    );
}

/**
 * Tabela do kit (`.cm-table`): cabeçalho e linhas na mesma grade (`--cm-cols`), para nada desalinhar. Abaixo de 760 px,
 * cada linha vira um bloco com o rótulo da coluna (`.cm-cell__label`). Uma seta só de ordenação, na coluna ativa.
 */
export function Table<T>({
    colunas,
    itens,
    chave,
    ordenacao,
    aoOrdenar,
    selecionado,
    vazio,
    rodape,
    className,
}: TableProps<T>) {
    const estilo = { '--cm-cols': colunas.map((c) => c.largura).join(' ') } as CSSProperties;
    return (
        <div className={classes('cm-table', className)} style={estilo}>
            <div className="cm-table__head">{colunas.map((coluna) => cabecalho(coluna, ordenacao, aoOrdenar))}</div>
            {itens.length === 0 && vazio}
            {itens.map((item) => (
                <div key={chave(item)} className={classes('cm-table__item', selecionado?.(item) && 'is-selected')}>
                    <div className="cm-table__row">
                        {colunas.map((coluna) => (
                            <div
                                key={coluna.chave}
                                className={classes(
                                    'cm-cell',
                                    coluna.principal && 'cm-cell--main',
                                    coluna.numerica && 'cm-cell--end',
                                    coluna.acoes && 'cm-cell--actions',
                                    coluna.mono && 'cm-mono',
                                )}
                            >
                                {!coluna.principal && !coluna.acoes && (
                                    <span className="cm-cell__label">{coluna.titulo}</span>
                                )}
                                {coluna.celula(item)}
                            </div>
                        ))}
                    </div>
                </div>
            ))}
            {rodape && <div className="cr-tabela__rodape">{rodape}</div>}
        </div>
    );
}

export interface CellTextProps {
    titulo: ReactNode;
    /** Linha de apoio abaixo do título (`.cm-cell__sub`). */
    sub?: ReactNode;
}

/** Título e linha de apoio na célula principal (`.cm-cell__text`). */
export function CellText({ titulo, sub }: CellTextProps) {
    return (
        <div className="cm-cell__text">
            <div className="cm-cell__title">{titulo}</div>
            {sub && <div className="cm-cell__sub">{sub}</div>}
        </div>
    );
}
