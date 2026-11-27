import React, {useMemo, useState} from "react";
import {
    flexRender,
    getCoreRowModel,
    getFacetedRowModel,
    getFacetedUniqueValues,
    getFilteredRowModel,
    getSortedRowModel,
    useReactTable,
} from "@tanstack/react-table";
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

const COLUNA_PADRAO = "minmax(0, 1fr)";

// Linhas escondidas pela busca ou pelos filtros de cabeçalho; filterFn casa qualquer valor marcado.
const filtroPorLista = (linha, id, marcados) => !marcados?.length || marcados.includes(linha.getValue(id));

// Busca geral: o texto aparece em qualquer coluna (sem acento e sem maiúsculas).
const normalizar = (v) => String(v ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const buscaGeral = (linha, id, termo) => !termo || normalizar(linha.getValue(id)).includes(normalizar(termo));

export function useTabela({data, columns, busca = "", getRowId, estadoInicial}) {
    const [sorting, setSorting] = useState(estadoInicial?.sorting ?? []);
    const [columnFilters, setColumnFilters] = useState([]);
    const colunas = useMemo(() => columns.map((c) => ({
        enableGlobalFilter: !!(c.accessorKey || c.accessorFn) && c.meta?.oculta !== true,
        filterFn: filtroPorLista,
        ...c,
    })), [columns]);

    return useReactTable({
        data,
        columns: colunas,
        getRowId,
        state: {sorting, columnFilters, globalFilter: busca},
        onSortingChange: setSorting,
        onColumnFiltersChange: setColumnFilters,
        globalFilterFn: buscaGeral,
        getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        getFacetedRowModel: getFacetedRowModel(),
        getFacetedUniqueValues: getFacetedUniqueValues(),
    });
}

function FiltroCabecalho({coluna}) {
    const {t} = useTranslation();
    const [ancora, setAncora] = useState(null);
    const marcados = coluna.getFilterValue() ?? [];
    const rotulo = coluna.columnDef.meta?.rotulo ?? ((v) => String(v ?? ""));
    const valores = [...coluna.getFacetedUniqueValues().keys()].sort((a, b) =>
        rotulo(a).localeCompare(rotulo(b), undefined, {numeric: true}));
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
                    {valores.map((valor) => (
                        <label key={String(valor)} className="cm-head__filter-item">
                            <input type="checkbox" checked={marcados.includes(valor)} onChange={() => alternar(valor)}/>
                            <span>{rotulo(valor) || t("grid.vazio-valor", {defaultValue: "(vazio)"})}</span>
                            <span className="cm-section__count">{coluna.getFacetedUniqueValues().get(valor)}</span>
                        </label>
                    ))}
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
    const classe = "cm-cell cm-cell--head" + (meta.classe?.includes("cm-cell--end") ? " cm-cell--end" : "");
    return (
        <span role="columnheader" className={classe}
              aria-sort={sentido === "asc" ? "ascending" : sentido === "desc" ? "descending" : undefined}>
            {ordena ? (
                <button type="button" className={"cm-sort" + (sentido ? " is-active" : "")}
                        onClick={coluna.getToggleSortingHandler()}>
                    {titulo}
                    <i className={"bi cm-sort__icon " + (sentido === "desc" ? "bi-arrow-down" : "bi-arrow-up")}
                       aria-hidden="true"/>
                </button>
            ) : titulo}
            {meta.filtro && <FiltroCabecalho coluna={coluna}/>}
        </span>
    );
}

// Tabela já montada: recebe a instância de useTabela (o TabelaPage a usa também para contagem e exportação).
export default function Tabela({tabela, ariaLabel, vazio, carregando = false, className}) {
    const {t} = useTranslation();
    const colunas = tabela.getVisibleLeafColumns();
    const linhas = tabela.getRowModel().rows;
    const cols = colunas.map((c) => c.columnDef.meta?.cols ?? COLUNA_PADRAO).join(" ");
    return (
        <div className={"cm-table cm-tabela" + (className ? " " + className : "")} role="table" aria-label={ariaLabel}
             aria-busy={carregando || undefined} style={{"--cm-cols": cols}}>
            {tabela.getHeaderGroups().map((grupo) => (
                <div key={grupo.id} className="cm-table__head cm-table__row" role="row">
                    {grupo.headers.map((cab) => <Cabecalho key={cab.id} cabecalho={cab}/>)}
                </div>
            ))}
            {linhas.length === 0 ? (
                <div className="cm-empty" role="status">
                    <span>{carregando ? "" : (vazio ?? t("grid.vazio", "Nada para mostrar."))}</span>
                </div>
            ) : linhas.map((linha) => (
                <div key={linha.id} className="cm-table__item" role="row">
                    <div className="cm-table__row">
                        {linha.getVisibleCells().map((celula) => (
                            <span key={celula.id} role="cell"
                                  className={"cm-cell " + (celula.column.columnDef.meta?.classe ?? "")}>
                                {flexRender(celula.column.columnDef.cell, celula.getContext())}
                            </span>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );
}
