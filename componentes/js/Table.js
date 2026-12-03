// Gerado de src/ por scripts/gerar-js.mjs. Não edite: mude o src e rode `pnpm build:js`.
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { classes } from './classes.js';
function cabecalho(coluna, ordenacao, aoOrdenar) {
    const fim = coluna.numerica || coluna.acoes;
    if (!coluna.ordenavel || !aoOrdenar) {
        return (_jsx("span", { className: fim ? 'cm-cell--end' : undefined, children: coluna.titulo }, coluna.chave));
    }
    const ativa = ordenacao?.coluna === coluna.chave;
    const icone = ativa ? (ordenacao?.direcao === 'desc' ? 'bi-arrow-down' : 'bi-arrow-up') : 'bi-arrow-down-up';
    return (_jsxs("button", { type: "button", className: classes('cm-sort', ativa && 'is-active', coluna.numerica && 'cm-cell--end'), "aria-pressed": ativa, onClick: () => aoOrdenar(coluna.chave), children: [_jsx("span", { children: coluna.titulo }), _jsx("i", { className: `bi ${icone} cm-sort__icon`, "aria-hidden": "true" })] }, coluna.chave));
}
/**
 * Tabela do kit (`.cm-table`): cabeçalho e linhas na mesma grade (`--cm-cols`), para nada desalinhar. Abaixo de 760 px,
 * cada linha vira um bloco com o rótulo da coluna (`.cm-cell__label`). Uma seta só de ordenação, na coluna ativa.
 */
export function Table({ colunas, itens, chave, ordenacao, aoOrdenar, selecionado, vazio, rodape, className, }) {
    const estilo = { '--cm-cols': colunas.map((c) => c.largura).join(' ') };
    return (_jsxs("div", { className: classes('cm-table', className), style: estilo, children: [_jsx("div", { className: "cm-table__head", children: colunas.map((coluna) => cabecalho(coluna, ordenacao, aoOrdenar)) }), itens.length === 0 && vazio, itens.map((item) => (_jsx("div", { className: classes('cm-table__item', selecionado?.(item) && 'is-selected'), children: _jsx("div", { className: "cm-table__row", children: colunas.map((coluna) => (_jsxs("div", { className: classes('cm-cell', coluna.principal && 'cm-cell--main', coluna.numerica && 'cm-cell--end', coluna.acoes && 'cm-cell--actions', coluna.mono && 'cm-mono'), children: [!coluna.principal && !coluna.acoes && (_jsx("span", { className: "cm-cell__label", children: coluna.titulo })), coluna.celula(item)] }, coluna.chave))) }) }, chave(item)))), rodape && _jsx("div", { className: "cr-tabela__rodape", children: rodape })] }));
}
/** Título e linha de apoio na célula principal (`.cm-cell__text`). */
export function CellText({ titulo, sub }) {
    return (_jsxs("div", { className: "cm-cell__text", children: [_jsx("div", { className: "cm-cell__title", children: titulo }), sub && _jsx("div", { className: "cm-cell__sub", children: sub })] }));
}
