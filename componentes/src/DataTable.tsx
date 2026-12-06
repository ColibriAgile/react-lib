'use client';

import {
    Fragment,
    useCallback,
    useEffect,
    useId,
    useLayoutEffect,
    useMemo,
    useRef,
    useState,
    type CSSProperties,
    type ReactNode,
} from 'react';

import { Button } from './Button';
import { ButtonGroup } from './ButtonGroup';
import { classes } from './classes';
import { SearchInput } from './Form';
import { IconButton } from './IconButton';
import { Toolbar } from './Page';
import type { ColunaTabela, OrdenacaoTabela } from './Table';

/** Valor de uma coluna: base da ordenação, da busca, do filtro de cabeçalho e da exportação. */
export type ValorDeColuna = string | number | boolean | Date | null | undefined;

export interface ColunaDados<T> extends Omit<ColunaTabela<T>, 'largura' | 'ordenavel'> {
    /** Largura na grade (`--cm-cols`). Padrão: `minmax(0, 1fr)`. */
    largura?: string;
    /** Valor da linha nesta coluna. Sem ele a coluna não ordena, não filtra e fica fora da busca e da exportação. */
    valor?: (item: T) => ValorDeColuna;
    /** O cabeçalho ordena. Padrão: `true` quando há `valor`. */
    ordenavel?: boolean;
    /** Liga o filtro de cabeçalho (lista de valores distintos, com contagem). Vale para valores primitivos. */
    filtro?: boolean;
    /** Texto de um valor na lista do filtro de cabeçalho. Padrão: o valor como texto. */
    rotuloFiltro?: (valor: ValorDeColuna) => string;
    /** Valor gravado na exportação, quando difere de `valor`. */
    valorExportado?: (item: T) => unknown;
    /** Largura mínima em px para decidir o que cabe. Padrão: o valor em px de `largura`, ou 100. */
    larguraMinima?: number;
    /**
     * Prioridade para sumir quando a largura não dá: a menor some primeiro e o valor passa a aparecer no detalhe da
     * linha, aberto pelo botão "…". Sem o campo, a coluna nunca some.
     */
    prioridadeOcultar?: number;
}

export interface TextosTabelaDados {
    /** `aria-label` do botão do filtro de cabeçalho e da lista dele. */
    filtrar: string;
    buscar: string;
    limpar: string;
    /** Valor vazio na lista do filtro. */
    valorVazio: string;
    /** Aviso quando a lista do filtro foi cortada (ex.: "+40: refine a busca"). */
    maisValores: (restantes: number) => string;
    /** Botão que abre as colunas que não couberam. */
    maisColunas: string;
    /** `aria-label` das caixas de seleção. */
    selecionar: string;
    /** Botão que abre o detalhe da linha. */
    detalhe: string;
    carregando: string;
    semDados: string;
    /** Contagem da barra da `DataTablePage` (ex.: "12 registros"). */
    total: (quantidade: number) => string;
    atualizar: string;
    exportar: string;
}

export const TEXTOS_TABELA_DADOS_PADRAO: TextosTabelaDados = {
    filtrar: 'Filtrar',
    buscar: 'Buscar',
    limpar: 'Limpar',
    valorVazio: '(vazio)',
    maisValores: (restantes) => `+${restantes}: refine a busca`,
    maisColunas: 'Mostrar mais colunas',
    selecionar: 'Selecionar',
    detalhe: 'Mostrar detalhe',
    carregando: 'Carregando…',
    semDados: 'Nada para mostrar.',
    total: (quantidade) => `${quantidade} registros`,
    atualizar: 'Atualizar',
    exportar: 'Exportar',
};

const COLUNA_PADRAO = 'minmax(0, 1fr)';
const LISTA_COM_BUSCA = 12; // acima disso o filtro de cabeçalho ganha campo de busca
const LISTA_MAXIMA = 300; // valores mostrados de uma vez no filtro de cabeçalho
const FOLGA_TABELA = 28; // padding horizontal da linha
const ESPACO_COLUNAS = 16; // column-gap
const COLUNA_DETALHE = 40; // botão "…"
const COLUNA_FIXA = 40; // caixa de seleção e seta do detalhe da linha

const normalizar = (valor: unknown): string =>
    String(valor ?? '')
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        .toLowerCase();

const vazio = (v: ValorDeColuna) => v === null || v === undefined || v === '';

function comparar(a: ValorDeColuna, b: ValorDeColuna): number {
    if (typeof a === 'number' && typeof b === 'number') return a - b;
    if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime();
    if (typeof a === 'boolean' && typeof b === 'boolean') return Number(a) - Number(b);
    return String(a).localeCompare(String(b), 'pt-BR', { numeric: true, sensitivity: 'base' });
}

type Filtros = Readonly<Record<string, ReadonlyArray<ValorDeColuna>>>;

export interface UseDataTableOptions<T> {
    colunas: ReadonlyArray<ColunaDados<T>>;
    itens: ReadonlyArray<T>;
    chave: (item: T) => string;
    /** Texto da busca geral: casa em qualquer coluna com `valor`, sem acento e sem maiúsculas. */
    busca?: string;
    /** Ordenação de partida. */
    ordenacaoInicial?: OrdenacaoTabela;
}

export interface DataTableState<T> {
    colunas: ReadonlyArray<ColunaDados<T>>;
    chave: (item: T) => string;
    /** Itens que passam pela busca e pelos filtros, já ordenados. */
    itens: ReadonlyArray<T>;
    ordenacao: OrdenacaoTabela | undefined;
    /** Troca a ordenação da coluna: crescente, depois decrescente, depois nenhuma. */
    alternarOrdenacao: (coluna: string) => void;
    filtros: Filtros;
    definirFiltro: (coluna: string, valores: ReadonlyArray<ValorDeColuna>) => void;
    /** Valores distintos da coluna e quantos itens cada um tem, considerando a busca e os outros filtros. */
    valoresDoFiltro: (coluna: string) => Map<ValorDeColuna, number>;
}

/**
 * Estado de uma tabela de dados: busca geral, ordenação por coluna e filtros de cabeçalho, tudo no cliente. Sem
 * dependência de biblioteca de tabela. Quando os dados vêm paginados do servidor, use a `Table` controlada.
 */
export function useDataTable<T>({
    colunas,
    itens,
    chave,
    busca = '',
    ordenacaoInicial,
}: UseDataTableOptions<T>): DataTableState<T> {
    const [ordenacao, setOrdenacao] = useState<OrdenacaoTabela | undefined>(ordenacaoInicial);
    const [filtros, setFiltros] = useState<Filtros>({});

    const termo = normalizar(busca.trim());
    const passaBusca = useCallback(
        (item: T) => !termo || colunas.some((c) => c.valor && !c.acoes && normalizar(c.valor(item)).includes(termo)),
        [termo, colunas],
    );

    const passaFiltros = useCallback(
        (item: T, exceto?: string) =>
            colunas.every((c) => {
                const marcados = filtros[c.chave];
                if (c.chave === exceto || !marcados || marcados.length === 0 || !c.valor) return true;
                return marcados.includes(c.valor(item));
            }),
        [colunas, filtros],
    );

    const linhas = useMemo(() => {
        const visiveis = itens.filter((item) => passaBusca(item) && passaFiltros(item));
        const coluna = ordenacao && colunas.find((c) => c.chave === ordenacao.coluna);
        if (!coluna?.valor || !ordenacao) return visiveis;
        const valor = coluna.valor;
        const sinal = ordenacao.direcao === 'desc' ? -1 : 1;
        return [...visiveis].sort((a, b) => {
            const va = valor(a);
            const vb = valor(b);
            // Valor vazio fica sempre no fim, qualquer que seja a direção.
            if (vazio(va) || vazio(vb)) return Number(vazio(va)) - Number(vazio(vb));
            return sinal * comparar(va, vb);
        });
    }, [itens, passaBusca, passaFiltros, ordenacao, colunas]);

    const alternarOrdenacao = useCallback((coluna: string) => {
        setOrdenacao((atual) => {
            if (atual?.coluna !== coluna) return { coluna, direcao: 'asc' };
            return atual.direcao === 'asc' ? { coluna, direcao: 'desc' } : undefined;
        });
    }, []);

    const definirFiltro = useCallback((coluna: string, valores: ReadonlyArray<ValorDeColuna>) => {
        setFiltros((atual) => {
            const proximo = { ...atual };
            if (valores.length > 0) proximo[coluna] = valores;
            else delete proximo[coluna];
            return proximo;
        });
    }, []);

    const valoresDoFiltro = useCallback(
        (chaveColuna: string) => {
            const contagem = new Map<ValorDeColuna, number>();
            const coluna = colunas.find((c) => c.chave === chaveColuna);
            if (!coluna?.valor) return contagem;
            for (const item of itens) {
                if (!passaBusca(item) || !passaFiltros(item, chaveColuna)) continue;
                const valor = coluna.valor(item);
                contagem.set(valor, (contagem.get(valor) ?? 0) + 1);
            }
            return contagem;
        },
        [colunas, itens, passaBusca, passaFiltros],
    );

    return { colunas, chave, itens: linhas, ordenacao, alternarOrdenacao, filtros, definirFiltro, valoresDoFiltro };
}

function FiltroCabecalho<T>({
    coluna,
    tabela,
    textos,
}: {
    coluna: ColunaDados<T>;
    tabela: DataTableState<T>;
    textos: TextosTabelaDados;
}) {
    const [aberto, setAberto] = useState(false);
    const [procura, setProcura] = useState('');
    const raiz = useRef<HTMLSpanElement>(null);
    const botao = useRef<HTMLButtonElement>(null);
    const idPainel = useId();
    const marcados = tabela.filtros[coluna.chave] ?? [];
    const rotulo = coluna.rotuloFiltro ?? ((v: ValorDeColuna) => String(v ?? ''));
    const nome = `${textos.filtrar}: ${coluna.titulo}`;

    useEffect(() => {
        if (!aberto) return undefined;
        const fora = (evento: MouseEvent) => {
            if (!raiz.current?.contains(evento.target as Node)) setAberto(false);
        };
        document.addEventListener('mousedown', fora);
        return () => document.removeEventListener('mousedown', fora);
    }, [aberto]);

    const contagem = aberto ? tabela.valoresDoFiltro(coluna.chave) : new Map<ValorDeColuna, number>();
    const todos = [...contagem.keys()].sort((a, b) =>
        rotulo(a).localeCompare(rotulo(b), 'pt-BR', { numeric: true, sensitivity: 'base' }),
    );
    const comBusca = todos.length > LISTA_COM_BUSCA;
    const achados =
        comBusca && procura ? todos.filter((v) => normalizar(rotulo(v)).includes(normalizar(procura))) : todos;
    const valores = achados.slice(0, LISTA_MAXIMA);
    const alternar = (valor: ValorDeColuna) =>
        tabela.definirFiltro(
            coluna.chave,
            marcados.includes(valor) ? marcados.filter((v) => v !== valor) : [...marcados, valor],
        );

    return (
        <span
            ref={raiz}
            className="cr-dtabela__filtro"
            role="presentation"
            onKeyDown={(evento) => {
                if (evento.key === 'Escape' && aberto) {
                    evento.stopPropagation();
                    setAberto(false);
                    botao.current?.focus();
                }
            }}
        >
            <button
                ref={botao}
                type="button"
                className={classes('cm-icon-btn', 'cr-dtabela__filtro-botao', marcados.length > 0 && 'is-active')}
                title={textos.filtrar}
                aria-label={nome}
                aria-haspopup="dialog"
                aria-expanded={aberto}
                aria-controls={aberto ? idPainel : undefined}
                onClick={() => setAberto((v) => !v)}
            >
                <i className={`bi ${marcados.length > 0 ? 'bi-funnel-fill' : 'bi-funnel'}`} aria-hidden="true" />
            </button>
            {aberto && (
                <div id={idPainel} className="cr-dtabela__filtro-lista" role="dialog" aria-label={nome}>
                    {comBusca && (
                        <input
                            type="search"
                            className="cm-input"
                            value={procura}
                            onChange={(e) => setProcura(e.target.value)}
                            placeholder={textos.buscar}
                            aria-label={textos.buscar}
                        />
                    )}
                    {valores.map((valor) => (
                        <label key={String(valor)} className="cr-dtabela__filtro-item">
                            <input
                                type="checkbox"
                                checked={marcados.includes(valor)}
                                onChange={() => alternar(valor)}
                            />
                            <span>{rotulo(valor) || textos.valorVazio}</span>
                            <span className="cm-section__count">{contagem.get(valor)}</span>
                        </label>
                    ))}
                    {achados.length > valores.length && (
                        <span className="cm-section__count">{textos.maisValores(achados.length - valores.length)}</span>
                    )}
                    {marcados.length > 0 && (
                        <button
                            type="button"
                            className="cm-btn cm-btn--sm"
                            onClick={() => tabela.definirFiltro(coluna.chave, [])}
                        >
                            {textos.limpar}
                        </button>
                    )}
                </div>
            )}
        </span>
    );
}

const larguraMinima = <T,>(coluna: ColunaDados<T>): number => {
    if (coluna.larguraMinima !== undefined) return coluna.larguraMinima;
    const px = /^([0-9]+(?:[.][0-9]+)?)px$/.exec(coluna.largura ?? '');
    return px ? parseFloat(px[1] ?? '100') : 100;
};

/** Colunas que não cabem em `largura`, na ordem de `prioridadeOcultar` (a menor some primeiro). */
export function colunasEscondidas<T>(colunas: ReadonlyArray<ColunaDados<T>>, largura: number, fixas = 0): Set<string> {
    const escondidas = new Set<string>();
    if (!largura) return escondidas;
    const candidatas = colunas
        .filter((c) => c.prioridadeOcultar !== undefined)
        .sort((a, b) => (a.prioridadeOcultar ?? 0) - (b.prioridadeOcultar ?? 0));
    const necessario = () => {
        const visiveis = colunas.filter((c) => !escondidas.has(c.chave));
        const mais = escondidas.size > 0 ? 1 : 0;
        const soma = visiveis.reduce((total, c) => total + larguraMinima(c), 0);
        const total = visiveis.length + mais + fixas;
        return soma + (total - 1) * ESPACO_COLUNAS + (mais ? COLUNA_DETALHE : 0) + fixas * COLUNA_FIXA + FOLGA_TABELA;
    };
    for (const c of candidatas) {
        if (necessario() <= largura) break;
        escondidas.add(c.chave);
    }
    return escondidas;
}

export interface SelecaoTabela {
    /** Chaves (`chave(item)`) das linhas marcadas. */
    ids: ReadonlyArray<string>;
    aoMudar: (ids: string[]) => void;
}

export interface DataTableViewProps<T> {
    tabela: DataTableState<T>;
    /** `aria-label` da tabela. */
    rotulo: string;
    /** Texto quando não há linhas. */
    vazio?: ReactNode;
    /** Classe do Bootstrap Icons do estado vazio. */
    iconeVazio?: string;
    carregando?: boolean;
    /** Duplo clique na linha (fora de botões, links e campos). */
    aoDuploClique?: (item: T) => void;
    /** Caixas de seleção por linha e no cabeçalho. */
    selecao?: SelecaoTabela;
    /** Conteúdo abaixo da linha, aberto pela seta (linha expansível). */
    detalhe?: (item: T) => ReactNode;
    /** Faixa abaixo das linhas (`.cr-tabela__rodape`), ex.: a `Pagination`. */
    rodape?: ReactNode;
    textos?: Partial<TextosTabelaDados>;
    className?: string;
}

export interface DataTableProps<T> extends UseDataTableOptions<T>, Omit<DataTableViewProps<T>, 'tabela'> {}

function alternarEmConjunto(definir: (fn: (atual: Set<string>) => Set<string>) => void, id: string) {
    definir((atual) => {
        const novo = new Set(atual);
        if (!novo.delete(id)) novo.add(id);
        return novo;
    });
}

function DataTableView<T>({
    tabela,
    rotulo,
    vazio: textoVazio,
    iconeVazio = 'bi-inbox',
    carregando = false,
    aoDuploClique,
    selecao,
    detalhe,
    rodape,
    textos: textosParciais,
    className,
}: DataTableViewProps<T>) {
    const textos = { ...TEXTOS_TABELA_DADOS_PADRAO, ...textosParciais };
    const raiz = useRef<HTMLDivElement>(null);
    const [largura, setLargura] = useState(0);
    const [abertas, setAbertas] = useState<Set<string>>(() => new Set());
    const [expandidas, setExpandidas] = useState<Set<string>>(() => new Set());

    useLayoutEffect(() => {
        const el = raiz.current;
        if (!el || typeof ResizeObserver === 'undefined') return undefined;
        const medir = () => setLargura(el.clientWidth);
        medir();
        const observador = new ResizeObserver(medir);
        observador.observe(el);
        return () => observador.disconnect();
    }, []);

    const fixas = (selecao ? 1 : 0) + (detalhe ? 1 : 0);
    const escondidas = colunasEscondidas(tabela.colunas, largura, fixas);
    const colunas = tabela.colunas.filter((c) => !escondidas.has(c.chave));
    const ocultas = tabela.colunas.filter((c) => escondidas.has(c.chave));
    const temDetalhe = ocultas.length > 0;
    const marcados = useMemo(() => new Set(selecao?.ids ?? []), [selecao?.ids]);
    const cols = [
        ...Array<string>(fixas).fill(`${COLUNA_FIXA}px`),
        ...colunas.map((c) => c.largura ?? COLUNA_PADRAO),
        ...(temDetalhe ? [`${COLUNA_DETALHE}px`] : []),
    ].join(' ');

    const linhas = tabela.itens.map((item) => ({ item, id: tabela.chave(item) }));
    const todasMarcadas = linhas.length > 0 && linhas.every((l) => marcados.has(l.id));
    const algumaMarcada = linhas.some((l) => marcados.has(l.id));
    const marcarTodas = () =>
        selecao?.aoMudar(
            todasMarcadas
                ? [...marcados].filter((id) => !linhas.some((l) => l.id === id))
                : [...new Set([...marcados, ...linhas.map((l) => l.id)])],
        );
    const marcarLinha = (id: string) =>
        selecao?.aoMudar(marcados.has(id) ? [...marcados].filter((x) => x !== id) : [...marcados, id]);

    return (
        <div
            ref={raiz}
            className={classes('cm-table', 'cr-dtabela', className)}
            role="table"
            aria-label={rotulo}
            aria-busy={carregando || undefined}
            style={{ '--cm-cols': cols } as CSSProperties}
        >
            <div className="cm-table__head" role="row">
                {selecao && (
                    <span role="columnheader" className="cr-dtabela__fixa">
                        <input
                            type="checkbox"
                            checked={todasMarcadas}
                            aria-label={textos.selecionar}
                            ref={(el) => {
                                if (el) el.indeterminate = !todasMarcadas && algumaMarcada;
                            }}
                            onChange={marcarTodas}
                        />
                    </span>
                )}
                {detalhe && <span role="columnheader" className="cr-dtabela__fixa" aria-hidden="true" />}
                {colunas.map((coluna) => {
                    const fim = coluna.numerica || coluna.acoes;
                    const ordena = (coluna.ordenavel ?? !!coluna.valor) && !coluna.acoes;
                    const ativa = tabela.ordenacao?.coluna === coluna.chave;
                    const direcao = ativa ? tabela.ordenacao?.direcao : undefined;
                    return (
                        <span
                            key={coluna.chave}
                            role="columnheader"
                            className={classes('cr-dtabela__cab', fim && 'cm-cell--end')}
                            aria-sort={direcao === 'asc' ? 'ascending' : direcao === 'desc' ? 'descending' : undefined}
                        >
                            {ordena ? (
                                <button
                                    type="button"
                                    className={classes(
                                        'cm-sort',
                                        coluna.numerica && 'cm-cell--end',
                                        ativa && 'is-active',
                                    )}
                                    onClick={() => tabela.alternarOrdenacao(coluna.chave)}
                                >
                                    <span>{coluna.titulo}</span>
                                    <i
                                        className={`bi cm-sort__icon ${ativa ? (direcao === 'desc' ? 'bi-arrow-down' : 'bi-arrow-up') : 'bi-arrow-down-up'}`}
                                        aria-hidden="true"
                                    />
                                </button>
                            ) : (
                                coluna.titulo
                            )}
                            {coluna.filtro && coluna.valor && (
                                <FiltroCabecalho coluna={coluna} tabela={tabela} textos={textos} />
                            )}
                        </span>
                    );
                })}
                {temDetalhe && <span role="columnheader" aria-label={textos.maisColunas} />}
            </div>
            {linhas.length === 0 ? (
                <div className="cm-empty" role="status">
                    <i className={`bi ${carregando ? 'bi-arrow-repeat cm-spin' : iconeVazio}`} aria-hidden="true" />
                    <span>{carregando ? textos.carregando : (textoVazio ?? textos.semDados)}</span>
                </div>
            ) : (
                linhas.map(({ item, id }) => {
                    const aberta = temDetalhe && abertas.has(id);
                    const expandida = !!detalhe && expandidas.has(id);
                    return (
                        <div
                            key={id}
                            className={classes('cm-table__item', marcados.has(id) && 'is-selected')}
                            role="presentation"
                        >
                            <div
                                className="cm-table__row"
                                role="row"
                                onDoubleClick={
                                    aoDuploClique
                                        ? (e) => {
                                              if (!(e.target as Element).closest('button, a, input, label'))
                                                  aoDuploClique(item);
                                          }
                                        : undefined
                                }
                            >
                                {selecao && (
                                    <span role="cell" className="cm-cell cr-dtabela__fixa">
                                        <input
                                            type="checkbox"
                                            checked={marcados.has(id)}
                                            aria-label={textos.selecionar}
                                            onChange={() => marcarLinha(id)}
                                        />
                                    </span>
                                )}
                                {detalhe && (
                                    <span role="cell" className="cm-cell cr-dtabela__fixa">
                                        <IconButton
                                            rotulo={textos.detalhe}
                                            icone={expandida ? 'bi-chevron-down' : 'bi-chevron-right'}
                                            aria-expanded={expandida}
                                            onClick={() => alternarEmConjunto(setExpandidas, id)}
                                        />
                                    </span>
                                )}
                                {colunas.map((coluna) => (
                                    <span
                                        key={coluna.chave}
                                        role="cell"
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
                                    </span>
                                ))}
                                {temDetalhe && (
                                    <span role="cell" className="cm-cell">
                                        <IconButton
                                            rotulo={textos.maisColunas}
                                            icone="bi-three-dots"
                                            className={aberta ? 'is-active' : undefined}
                                            aria-expanded={aberta}
                                            onClick={() => alternarEmConjunto(setAbertas, id)}
                                        />
                                    </span>
                                )}
                            </div>
                            {aberta && (
                                <div className="cm-table__detail" role="row">
                                    <div role="cell">
                                        <dl className="cr-dtabela__detalhe">
                                            {ocultas.map((coluna) => (
                                                <Fragment key={coluna.chave}>
                                                    <dt>{coluna.titulo}</dt>
                                                    <dd>{coluna.celula(item)}</dd>
                                                </Fragment>
                                            ))}
                                        </dl>
                                    </div>
                                </div>
                            )}
                            {expandida && detalhe && (
                                <div className="cm-table__detail" role="row">
                                    <div role="cell">{detalhe(item)}</div>
                                </div>
                            )}
                        </div>
                    );
                })
            )}
            {rodape && <div className="cr-tabela__rodape">{rodape}</div>}
        </div>
    );
}

/**
 * Tabela com os dados no cliente (`.cm-table`): busca geral, ordenação, filtro de cabeçalho, seleção, linha
 * expansível, duplo clique e colunas que somem pela largura (o valor vai para o detalhe da linha). Mesma marcação da
 * `Table`; use esta quando todos os dados já estão no app e aquela quando o servidor ordena e pagina.
 */
export function DataTable<T>({ colunas, itens, chave, busca, ordenacaoInicial, ...visual }: DataTableProps<T>) {
    const tabela = useDataTable({ colunas, itens, chave, busca, ordenacaoInicial });
    return <DataTableView tabela={tabela} {...visual} />;
}

export interface AcaoDaPagina {
    texto: string;
    aoClicar: () => void;
    /** A ação principal da página (uma só, a última). */
    principal?: boolean;
    desabilitada?: boolean;
}

export interface DataTablePageProps<T>
    extends Omit<UseDataTableOptions<T>, 'busca'>, Omit<DataTableViewProps<T>, 'tabela'> {
    /** Contagem na barra. Padrão: `textos.total(quantidade)`. */
    contagem?: (quantidade: number) => ReactNode;
    /** Conteúdo após a contagem, ex.: um grupo de filtros. */
    ferramentas?: ReactNode;
    /** Ações à direita; a principal por último. */
    acoes?: ReadonlyArray<AcaoDaPagina>;
    aoAtualizar?: () => void;
    /** Sem ele não há botão de exportar. Recebe as linhas visíveis (após busca e filtros) e as colunas com `valor`. */
    aoExportar?: (itens: T[], colunas: ColunaDados<T>[]) => void;
}

/**
 * Página de listagem: a barra acima (busca e contagem à esquerda; atualizar, exportar e ações à direita) e uma única
 * superfície de tabela abaixo, com a busca ligada à `DataTable`.
 */
export function DataTablePage<T>({
    colunas,
    itens,
    chave,
    ordenacaoInicial,
    contagem,
    ferramentas,
    acoes,
    aoAtualizar,
    aoExportar,
    textos: textosParciais,
    ...visual
}: DataTablePageProps<T>) {
    const textos = { ...TEXTOS_TABELA_DADOS_PADRAO, ...textosParciais };
    const [busca, setBusca] = useState('');
    const tabela = useDataTable({ colunas, itens, chave, busca, ordenacaoInicial });
    const total = tabela.itens.length;
    const exportar = () =>
        aoExportar?.(
            [...tabela.itens],
            colunas.filter((c) => c.valor && !c.acoes),
        );
    const temFim = !!aoAtualizar || !!aoExportar || (acoes?.length ?? 0) > 0;

    return (
        <div className="cm-page cr-dtabela-pagina">
            <Toolbar
                fim={
                    temFim && (
                        <>
                            {aoAtualizar && (
                                <IconButton
                                    rotulo={textos.atualizar}
                                    icone="bi-arrow-clockwise"
                                    onClick={aoAtualizar}
                                />
                            )}
                            {aoExportar && (
                                <IconButton rotulo={textos.exportar} icone="bi-download" onClick={exportar} />
                            )}
                            {acoes && acoes.length > 0 && (
                                <ButtonGroup>
                                    {acoes.map((acao) => (
                                        <Button
                                            key={acao.texto}
                                            variante={acao.principal ? 'principal' : 'secundario'}
                                            disabled={acao.desabilitada}
                                            onClick={acao.aoClicar}
                                        >
                                            {acao.texto}
                                        </Button>
                                    ))}
                                </ButtonGroup>
                            )}
                        </>
                    )
                }
            >
                <SearchInput
                    rotulo={textos.buscar}
                    placeholder={textos.buscar}
                    value={busca}
                    onChange={(e) => setBusca(e.target.value)}
                />
                <span className="cm-section__count" aria-live="polite">
                    {contagem ? contagem(total) : textos.total(total)}
                </span>
                {ferramentas && <div className="cm-section__tools">{ferramentas}</div>}
            </Toolbar>
            <DataTableView tabela={tabela} textos={textos} {...visual} />
        </div>
    );
}
