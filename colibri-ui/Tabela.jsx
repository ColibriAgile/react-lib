import React, {Fragment, useLayoutEffect, useMemo, useRef, useState} from "react";
import {
    columnFacetingFeature,
    columnFilteringFeature,
    columnVisibilityFeature,
    createFacetedRowModel,
    createFacetedUniqueValues,
    createFilteredRowModel,
    createSortedRowModel,
    flexRender,
    globalFilteringFeature,
    rowSortingFeature,
    sortFn_alphanumeric,
    sortFn_basic,
    sortFn_datetime,
    sortFn_text,
    tableFeatures,
    useTable,
} from "@tanstack/react-table";
import {useVirtualizer} from "@tanstack/react-virtual";
import {Popover} from "@mui/material";
import {useTranslation} from "react-i18next";
import "./tabela.css";

// Tabela da linha Colibri UI (DESIGN.md, "Anatomia de página"): HTML do kit (.cm-table) sobre o TanStack Table,
// sem DevExtreme. Substitui o Grade/GridPage de quem migrar; o GridPage continua para os sistemas que ainda
// usam o DevExtreme.
//
// Colunas: definição do TanStack (accessorKey/accessorFn, header, cell, enableSorting) mais `meta`:
//   cols      largura em grid-template-columns (padrão "minmax(0, 1fr)"), ex.: "130px", "minmax(140px, 1fr)"
//   classe    classes extras da célula (ex.: "cm-mono", "cm-cell--end", "cm-cell--actions")
//   filtro    true liga o filtro de cabeçalho (lista de valores distintos)
//   rotulo    (valor) => texto mostrado na lista do filtro de cabeçalho
//   exportar  (linha) => valor gravado no Excel (padrão: o valor da coluna)
//   oculta    true tira a coluna da exportação (ex.: coluna de ações)
//   min       largura mínima em px para decidir o que cabe (padrão: o valor em px de `cols`, ou 100)
//   ocultar   prioridade para sumir quando a largura não dá: a menor some primeiro e seu valor passa a aparecer no
//             detalhe da linha, aberto pelo botão "…" no fim dela; sem o campo, a coluna nunca some

const COLUNA_PADRAO = "minmax(0, 1fr)";

// Linhas escondidas pela busca ou pelos filtros de cabeçalho; filterFn casa qualquer valor marcado.
const filtroPorLista = (linha, id, marcados) => !marcados?.length || marcados.includes(linha.getValue(id));

// Busca geral: o texto aparece em qualquer coluna (sem acento e sem maiúsculas).
const LISTA_COM_BUSCA = 12; // acima disso o filtro de cabeçalho ganha campo de busca
const LISTA_MAXIMA = 300; // valores mostrados de uma vez no filtro de cabeçalho

const normalizar = (v) => String(v ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const buscaGeral = (linha, id, termo) => !termo || normalizar(linha.getValue(id)).includes(normalizar(termo));

// TanStack Table 9: só o que a tabela usa, registrado por inteiro aqui (ordenação, filtro de cabeçalho, busca geral,
// valores distintos do filtro e visibilidade de coluna). As sortFns são as que o "auto" escolhe por tipo de valor.
const FEATURES = tableFeatures({
    columnVisibilityFeature,
    rowSortingFeature,
    columnFilteringFeature,
    globalFilteringFeature,
    columnFacetingFeature,
    sortedRowModel: createSortedRowModel(),
    filteredRowModel: createFilteredRowModel(),
    facetedRowModel: createFacetedRowModel(),
    facetedUniqueValues: createFacetedUniqueValues(),
    sortFns: {alphanumeric: sortFn_alphanumeric, basic: sortFn_basic, datetime: sortFn_datetime, text: sortFn_text},
});

export function useTabela({data, columns, busca = "", getRowId, estadoInicial}) {
    const [sorting, setSorting] = useState(estadoInicial?.sorting ?? []);
    const [columnFilters, setColumnFilters] = useState([]);
    const colunas = useMemo(() => columns.map((c) => ({
        enableGlobalFilter: !!(c.accessorKey || c.accessorFn) && c.meta?.oculta !== true,
        filterFn: filtroPorLista,
        ...c,
    })), [columns]);

    return useTable({
        features: FEATURES,
        data,
        columns: colunas,
        getRowId,
        state: {sorting, columnFilters, globalFilter: busca},
        onSortingChange: setSorting,
        onColumnFiltersChange: setColumnFilters,
        globalFilterFn: buscaGeral,
    });
}

function FiltroCabecalho({coluna}) {
    const {t} = useTranslation();
    const [ancora, setAncora] = useState(null);
    const marcados = coluna.getFilterValue() ?? [];
    const rotulo = coluna.columnDef.meta?.rotulo ?? ((v) => String(v ?? ""));
    const [procura, setProcura] = useState("");
    const todos = [...coluna.getFacetedUniqueValues().keys()].sort((a, b) =>
        rotulo(a).localeCompare(rotulo(b), undefined, {numeric: true}));
    const comBusca = todos.length > LISTA_COM_BUSCA;
    const achados = comBusca && procura ? todos.filter((v) => normalizar(rotulo(v)).includes(normalizar(procura))) : todos;
    const valores = achados.slice(0, LISTA_MAXIMA);
    const alternar = (valor) => {
        const novo = marcados.includes(valor) ? marcados.filter((v) => v !== valor) : [...marcados, valor];
        coluna.setFilterValue(novo.length ? novo : undefined);
    };
    const titulo = t("grid.filtrar", {defaultValue: "Filtrar"});
    return (
        <>
            <button type="button" className={"cm-icon-btn cm-head__filter" + (marcados.length ? " is-active" : "")}
                    title={titulo} aria-label={titulo} aria-haspopup="dialog"
                    onClick={(e) => setAncora(e.currentTarget)}>
                <i className={"bi " + (marcados.length ? "bi-funnel-fill" : "bi-funnel")} aria-hidden="true"/>
            </button>
            <Popover open={!!ancora} anchorEl={ancora} onClose={() => setAncora(null)}
                     anchorOrigin={{vertical: "bottom", horizontal: "left"}}>
                <div className="cm-head__filter-list" role="group" aria-label={titulo}>
                    {comBusca && (
                        <input type="search" className="cm-input" value={procura} autoFocus
                               onChange={(e) => setProcura(e.target.value)}
                               placeholder={t("grid.buscar", "Buscar")} aria-label={t("grid.buscar", "Buscar")}/>
                    )}
                    {valores.map((valor) => (
                        <label key={String(valor)} className="cm-head__filter-item">
                            <input type="checkbox" checked={marcados.includes(valor)} onChange={() => alternar(valor)}/>
                            <span>{rotulo(valor) || t("grid.vazio-valor", {defaultValue: "(vazio)"})}</span>
                            <span className="cm-section__count">{coluna.getFacetedUniqueValues().get(valor)}</span>
                        </label>
                    ))}
                    {achados.length > valores.length && (
                        <span className="cm-section__count">
                            {t("grid.mais-valores", {count: achados.length - valores.length, defaultValue: "+{{count}}: refine a busca"})}
                        </span>
                    )}
                    {marcados.length > 0 && (
                        <button type="button" className="cm-btn cm-btn--sm" onClick={() => coluna.setFilterValue(undefined)}>
                            {t("grid.limpar", {defaultValue: "Limpar"})}
                        </button>
                    )}
                </div>
            </Popover>
        </>
    );
}

function Cabecalho({cabecalho}) {
    const coluna = cabecalho.column;
    const meta = coluna.columnDef.meta ?? {};
    const ordena = coluna.getCanSort();
    const sentido = coluna.getIsSorted();
    const titulo = flexRender(coluna.columnDef.header, cabecalho.getContext());
    const alinhadaFim = !!meta.classe?.includes("cm-cell--end");
    const classe = "cm-cell cm-cell--head" + (alinhadaFim ? " cm-cell--end" : "");
    return (
        <span role="columnheader" className={classe}
              aria-sort={sentido === "asc" ? "ascending" : sentido === "desc" ? "descending" : undefined}>
            {ordena ? (
                <button type="button" className={"cm-sort" + (alinhadaFim ? " cm-cell--end" : "") + (sentido ? " is-active" : "")}
                        onClick={coluna.getToggleSortingHandler()}>
                    <span>{titulo}</span>
                    <i className={"bi cm-sort__icon " + (sentido === "desc" ? "bi-arrow-down" : "bi-arrow-up")}
                       aria-hidden="true"/>
                </button>
            ) : titulo}
            {meta.filtro && <FiltroCabecalho coluna={coluna}/>}
        </span>
    );
}

const FOLGA_TABELA = 28; // padding horizontal da linha (16 + 12)
const ESPACO_COLUNAS = 16; // column-gap
const COLUNA_DETALHE = 40; // botão "…"
const COLUNA_FIXA = 40; // caixa de seleção e seta do detalhe da linha
const ALTURA_LINHA = 44; // estimativa para a rolagem virtual (a altura real é medida)

const larguraMinima = (coluna) => {
    const meta = coluna.columnDef.meta ?? {};
    if (meta.min !== undefined) return meta.min;
    const px = /^([0-9]+(?:[.][0-9]+)?)px$/.exec(meta.cols ?? "");
    return px ? parseFloat(px[1]) : 100;
};

// Colunas que não cabem em `largura`, na ordem de prioridade de `meta.ocultar` (a menor some primeiro).
function colunasEscondidas(colunas, largura, fixas = 0) {
    const escondidas = new Set();
    if (!largura) return escondidas;
    const candidatas = colunas.filter((c) => c.columnDef.meta?.ocultar !== undefined)
        .sort((a, b) => a.columnDef.meta.ocultar - b.columnDef.meta.ocultar);
    const necessario = () => {
        const visiveis = colunas.filter((c) => !escondidas.has(c.id));
        const mais = escondidas.size ? 1 : 0;
        const soma = visiveis.reduce((total, c) => total + larguraMinima(c), 0);
        const total = visiveis.length + mais + fixas;
        return soma + (total - 1) * ESPACO_COLUNAS + (mais ? COLUNA_DETALHE : 0) + fixas * COLUNA_FIXA + FOLGA_TABELA;
    };
    for (const c of candidatas) {
        if (necessario() <= largura) break;
        escondidas.add(c.id);
    }
    return escondidas;
}

// Props de Tabela (além das de useTabela):
//   aoDuploClique(linhaOriginal)  duplo clique na linha (fora de botões, links e campos), como o onRowDblClick do DevExtreme
//   altura                        altura CSS fixa: a tabela rola por dentro e liga a rolagem virtual
//   virtual                       liga a rolagem virtual sem altura própria (ex.: dentro de .cm-grid-page, que já limita)
//   selecao {ids, aoMudar}        caixas de seleção por linha e no cabeçalho; ids é um array de getRowId
//   detalhe(linhaOriginal)        conteúdo mostrado abaixo da linha ao abrir a seta (master-detail)
export default function Tabela({
                                   tabela, ariaLabel, vazio, iconeVazio = "bi-inbox", carregando = false, className, aoDuploClique,
                                   altura, virtual = false, selecao, detalhe,
                               }) {
    const {t} = useTranslation();
    const raiz = useRef(null);
    const [largura, setLargura] = useState(0);
    const [abertas, setAbertas] = useState(() => new Set());
    const [expandidas, setExpandidas] = useState(() => new Set());

    useLayoutEffect(() => {
        const el = raiz.current;
        if (!el) return undefined;
        const medir = () => setLargura(el.clientWidth);
        medir();
        const observador = new ResizeObserver(medir);
        observador.observe(el);
        return () => observador.disconnect();
    }, []);

    const fixas = (selecao ? 1 : 0) + (detalhe ? 1 : 0);
    const todas = tabela.getVisibleLeafColumns();
    const escondidas = colunasEscondidas(todas, largura, fixas);
    const colunas = todas.filter((c) => !escondidas.has(c.id));
    const ocultas = todas.filter((c) => escondidas.has(c.id));
    const temDetalhe = ocultas.length > 0;
    const linhas = tabela.getRowModel().rows;
    const marcados = useMemo(() => new Set(selecao?.ids ?? []), [selecao?.ids]);
    const cols = [
        ...Array(fixas).fill(COLUNA_FIXA + "px"),
        ...colunas.map((c) => c.columnDef.meta?.cols ?? COLUNA_PADRAO),
        ...(temDetalhe ? [COLUNA_DETALHE + "px"] : []),
    ].join(" ");
    const alternar = (conjunto, definir) => (id) => definir((atual) => {
        const novo = new Set(atual);
        if (!novo.delete(id)) novo.add(id);
        return novo;
    });
    const alternarOculta = alternar(abertas, setAbertas);
    const alternarExpandida = alternar(expandidas, setExpandidas);
    const tituloDe = (c) => (typeof c.columnDef.header === "string" ? c.columnDef.header : c.id);
    const verMais = t("grid.ver-mais", {defaultValue: "Mostrar mais colunas"});

    const virtualizar = virtual || !!altura;
    const virtualizador = useVirtualizer({
        count: linhas.length,
        getScrollElement: () => raiz.current,
        estimateSize: () => ALTURA_LINHA,
        overscan: 10,
        enabled: virtualizar,
    });
    const itens = virtualizar ? virtualizador.getVirtualItems() : null;
    const antes = itens?.length ? itens[0].start : 0;
    const depois = itens?.length ? virtualizador.getTotalSize() - itens[itens.length - 1].end : 0;
    const visiveis = itens ? itens.map((it) => ({linha: linhas[it.index], indice: it.index})) :
        linhas.map((linha, indice) => ({linha, indice}));

    const idsLinhas = linhas.map((l) => l.id);
    const todasMarcadas = idsLinhas.length > 0 && idsLinhas.every((id) => marcados.has(id));
    const algumaMarcada = idsLinhas.some((id) => marcados.has(id));
    const marcarTodas = () => selecao.aoMudar(todasMarcadas ?
        [...marcados].filter((id) => !idsLinhas.includes(id)) : [...new Set([...marcados, ...idsLinhas])]);
    const marcarLinha = (id) => selecao.aoMudar(marcados.has(id) ? [...marcados].filter((x) => x !== id) : [...marcados, id]);
    const rotuloSelecionar = t("grid.selecionar", {defaultValue: "Selecionar"});

    return (
        <div ref={raiz} className={"cm-table cm-tabela" + (className ? " " + className : "")} role="table"
             aria-label={ariaLabel} aria-busy={carregando || undefined}
             style={{"--cm-cols": cols, ...(altura ? {height: altura, overflow: "auto"} : {})}}>
            {tabela.getHeaderGroups().map((grupo) => (
                <div key={grupo.id} className="cm-table__head cm-table__row" role="row">
                    {selecao && (
                        <span role="columnheader" className="cm-cell cm-cell--check">
                            <input type="checkbox" checked={todasMarcadas} aria-label={rotuloSelecionar}
                                   ref={(el) => { if (el) el.indeterminate = !todasMarcadas && algumaMarcada; }}
                                   onChange={marcarTodas}/>
                        </span>
                    )}
                    {detalhe && <span role="columnheader" className="cm-cell" aria-hidden="true"/>}
                    {grupo.headers.filter((cab) => !escondidas.has(cab.column.id))
                        .map((cab) => <Cabecalho key={cab.id} cabecalho={cab}/>)}
                    {temDetalhe && <span role="columnheader" className="cm-cell" aria-label={verMais}/>}
                </div>
            ))}
            {linhas.length === 0 ? (
                <div className="cm-empty" role="status">
                    <i className={"bi " + (carregando || vazio === "" ? "bi-arrow-repeat cm-spin" : iconeVazio)} aria-hidden="true"/>
                    <span>{carregando || vazio === "" ? t("acao.carregando", "Carregando…") : (vazio ?? t("grid.vazio", "Nada para mostrar."))}</span>
                </div>
            ) : (
                <>
                    {antes > 0 && <div aria-hidden="true" style={{height: antes}}/>}
                    {visiveis.map(({linha, indice}) => {
                        const aberta = temDetalhe && abertas.has(linha.id);
                        const expandida = !!detalhe && expandidas.has(linha.id);
                        return (
                            <div key={linha.id} className="cm-table__item" role="row" data-index={indice}
                                 ref={virtualizar ? virtualizador.measureElement : undefined}>
                                <div className="cm-table__row"
                                     onDoubleClick={aoDuploClique ? (e) => {
                                         if (!e.target.closest("button, a, input, label")) aoDuploClique(linha.original);
                                     } : undefined}>
                                    {selecao && (
                                        <span role="cell" className="cm-cell cm-cell--check">
                                            <input type="checkbox" checked={marcados.has(linha.id)}
                                                   aria-label={rotuloSelecionar} onChange={() => marcarLinha(linha.id)}/>
                                        </span>
                                    )}
                                    {detalhe && (
                                        <span role="cell" className="cm-cell cm-cell--expand">
                                            <button type="button" className="cm-icon-btn" aria-expanded={expandida}
                                                    title={t("grid.detalhe", {defaultValue: "Mostrar detalhe"})}
                                                    aria-label={t("grid.detalhe", {defaultValue: "Mostrar detalhe"})}
                                                    onClick={() => alternarExpandida(linha.id)}>
                                                <i className={"bi " + (expandida ? "bi-chevron-down" : "bi-chevron-right")}
                                                   aria-hidden="true"/>
                                            </button>
                                        </span>
                                    )}
                                    {linha.getVisibleCells().filter((celula) => !escondidas.has(celula.column.id)).map((celula) => {
                                        const classeCol = celula.column.columnDef.meta?.classe ?? "";
                                        const rotulo = !classeCol.includes("cm-cell--actions") ? tituloDe(celula.column) : "";
                                        return (
                                            <span key={celula.id} role="cell"
                                                  className={"cm-cell" + (classeCol ? " " + classeCol : "")}>
                                                {rotulo && <span className="cm-cell__label">{rotulo}</span>}
                                                {flexRender(celula.column.columnDef.cell, celula.getContext())}
                                            </span>
                                        );
                                    })}
                                    {temDetalhe && (
                                        <span role="cell" className="cm-cell cm-cell--more">
                                            <button type="button" className={"cm-icon-btn" + (aberta ? " is-active" : "")}
                                                    title={verMais} aria-label={verMais} aria-expanded={aberta}
                                                    onClick={() => alternarOculta(linha.id)}>
                                                <i className="bi bi-three-dots" aria-hidden="true"/>
                                            </button>
                                        </span>
                                    )}
                                </div>
                                {aberta && (
                                    <div className="cm-table__detail">
                                        <dl className="cm-tabela__detalhe">
                                            {ocultas.map((c) => {
                                                const celula = linha.getVisibleCells().find((x) => x.column.id === c.id);
                                                return (
                                                    <Fragment key={c.id}>
                                                        <dt>{tituloDe(c)}</dt>
                                                        <dd>{flexRender(c.columnDef.cell, celula.getContext())}</dd>
                                                    </Fragment>
                                                );
                                            })}
                                        </dl>
                                    </div>
                                )}
                                {expandida && <div className="cm-table__detail">{detalhe(linha.original)}</div>}
                            </div>
                        );
                    })}
                    {depois > 0 && <div aria-hidden="true" style={{height: depois}}/>}
                </>
            )}
        </div>
    );
}

// Tabela solta, sem barra de busca/ações (grades dentro de outras telas, no lugar do components/Grade do Hub).
// Props: data, columns, getRowId, ariaLabel, vazio, aoDuploClique, estadoInicial (como em TabelaPage/Tabela).
export function TabelaSimples({data, columns, getRowId, estadoInicial, ...resto}) {
    const tabela = useTabela({data, columns, getRowId, estadoInicial});
    return <Tabela tabela={tabela} {...resto}/>;
}
