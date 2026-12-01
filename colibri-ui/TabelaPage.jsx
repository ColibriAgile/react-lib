import React, {useState} from "react";
import {usePromiseTracker} from "react-promise-tracker";
import {useTranslation} from "react-i18next";
import Tabela, {useTabela} from "./Tabela";

// Página de listagem da linha Colibri UI sem DevExtreme (DESIGN.md, "Anatomia de página"): barra acima da
// tabela, com busca e contagem à esquerda e ações à direita, e uma única superfície de tabela. Substitui o
// GridPage de quem migrar; devolve o mesmo filho direto de .cm-content (a página devolve <>diálogos + TabelaPage</>).
//
// Props: title (nome do arquivo exportado e aria-label), data (array), columns (ver Tabela.jsx), getRowId,
// countLabel(count), tools (conteúdo após a contagem, ex.: .cm-tag-filter), actions ([{text, onClick, variant,
// disabled}], o principal por último), reloadButtonOnClick, onExport(linhas, colunas) (sem ele não há botão de
// exportar; as linhas são as visíveis após busca e filtros) e vazio (texto quando não há linhas).

export default function TabelaPage({
                                       title,
                                       data,
                                       columns,
                                       getRowId,
                                       countLabel,
                                       tools,
                                       actions,
                                       reloadButtonOnClick,
                                       onExport,
                                       vazio,
                                       iconeVazio,
                                       estadoInicial,
                                       aoDuploClique,
                                   }) {
    const {t} = useTranslation();
    const {promiseInProgress} = usePromiseTracker();
    const [busca, setBusca] = useState("");
    const tabela = useTabela({data, columns, busca, getRowId, estadoInicial});
    const total = tabela.getRowModel().rows.length;
    const textoTotal = countLabel ? countLabel(total) : t("grid.total", {count: total, defaultValue: "{{count}} registros"});

    const exportar = () => onExport(
        tabela.getRowModel().rows.map((l) => l.original),
        tabela.getVisibleLeafColumns().filter((c) => c.columnDef.meta?.oculta !== true),
        tabela,
    );

    return (
        <div className="cm-page cm-grid-page">
            <div className="cm-toolbar cm-tabela-barra">
                <label className="cm-search">
                    <i className="bi bi-search" aria-hidden="true"/>
                    <input type="search" value={busca} onChange={(e) => setBusca(e.target.value)}
                           placeholder={t("grid.buscar", "Buscar")} aria-label={t("grid.buscar", "Buscar")}/>
                </label>
                <span className="cm-section__count" aria-live="polite">{textoTotal}</span>
                {tools && <div className="cm-section__tools">{tools}</div>}
                <div className="cm-toolbar__end">
                    {reloadButtonOnClick && (
                        <button type="button" className="cm-icon-btn" onClick={reloadButtonOnClick}
                                title={t("grid.atualizar", "Atualizar")} aria-label={t("grid.atualizar", "Atualizar")}>
                            <i className="bi bi-arrow-clockwise" aria-hidden="true"/>
                        </button>
                    )}
                    {onExport && (
                        <button type="button" className="cm-icon-btn" onClick={exportar}
                                title={t("grid.exportar", "Exportar")} aria-label={t("grid.exportar", "Exportar")}>
                            <i className="bi bi-download" aria-hidden="true"/>
                        </button>
                    )}
                    {actions?.length > 0 && (
                        <div className="cm-btn-group">
                            {actions.map((acao) => (
                                <button key={acao.text} type="button" disabled={acao.disabled} onClick={acao.onClick}
                                        className={"cm-btn" + (acao.variant === "contained" ? " cm-btn--primary" : "")}>
                                    {acao.text}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>
            <Tabela tabela={tabela} ariaLabel={title} vazio={vazio} iconeVazio={iconeVazio} carregando={promiseInProgress}
                    aoDuploClique={aoDuploClique} virtual/>
        </div>
    );
}
