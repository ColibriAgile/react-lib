// Gerado de src/ por scripts/gerar-js.mjs. Não edite: mude o src e rode `pnpm build:js`.
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Fragment, useId } from 'react';
import { classes } from './classes.js';
/** Primeira linha da página (`.cm-toolbar`). A página não repete o título: a barra superior já nomeia a tarefa. */
export function Toolbar({ children, fim }) {
    return (_jsxs("div", { className: "cm-toolbar", children: [children, fim && _jsx("div", { className: "cm-toolbar__end", children: fim })] }));
}
/** Texto curto de contexto à esquerda da barra (`.cm-section__hint--toolbar`), no lugar da busca. */
export function ToolbarHint({ children }) {
    return _jsx("span", { className: "cm-section__hint cm-section__hint--toolbar", children: children });
}
/**
 * Seção da página (`<section>` com `.cm-section__head`): título, contagem e ferramentas. Numa página de configurações,
 * cada grupo é uma seção com um único `FormPanel` e o Salvar do grupo no fim.
 */
export function Section({ titulo, contagem, ferramentas, dica, nivel = 2, id, children }) {
    const idTitulo = useId();
    const Titulo = `h${nivel}`;
    return (_jsxs("section", { id: id, "aria-labelledby": idTitulo, children: [_jsxs("div", { className: "cm-section__head", children: [_jsx(Titulo, { className: "cm-section__title", id: idTitulo, children: titulo }), contagem !== undefined && _jsx("span", { className: "cm-section__count", children: contagem }), ferramentas && _jsx("div", { className: "cm-section__tools", children: ferramentas })] }), dica && _jsx("p", { className: "cm-section__hint", children: dica }), children] }));
}
/** Superfície do kit (`.cm-panel`). */
export function Panel({ children, className }) {
    return _jsx("div", { className: classes('cm-panel', className), children: children });
}
/** Pares rótulo e valor (`.cm-pairs`, um `<dl>`), dentro de um bloco com título; nunca soltos numa grade. */
export function Pairs({ itens }) {
    return (_jsx("dl", { className: "cm-pairs", children: itens.map((item) => (_jsxs(Fragment, { children: [_jsx("dt", { children: item.rotulo }), _jsx("dd", { className: item.mono ? 'cm-mono' : undefined, children: item.valor })] }, item.rotulo))) }));
}
