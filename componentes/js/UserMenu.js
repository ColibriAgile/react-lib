// Gerado de src/ por scripts/gerar-js.mjs. Não edite: mude o src e rode `pnpm build:js`.
'use client';
import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useId } from 'react';
import { useMenuFlutuante } from './menuFlutuante.js';
/**
 * Menu da conta na barra superior: um botão com o nome de quem entrou que abre uma lista (sem `role="menu"`, como o
 * `LanguageMenu`), com o nome e o e-mail no topo e o Sair no fim. Esc e clique fora fecham com o foco no botão. Vai por
 * último nas `acoes` do `AppShell`, depois do tema, separado das outras ações pela linha vertical do kit.
 */
export function UserMenu({ rotulo, nome, email, sair, separador = true }) {
    const idLista = useId();
    const { aberto, posicao, alternar, botaoRef, listaRef } = useMenuFlutuante();
    return (_jsxs(_Fragment, { children: [separador && _jsx("span", { className: "cm-topbar__divider", "aria-hidden": "true" }), _jsxs("button", { type: "button", className: "cm-topbar__action cr-usuario", "aria-expanded": aberto, "aria-controls": idLista, "aria-label": `${rotulo}: ${nome}`, title: rotulo, onClick: alternar, ref: botaoRef, children: [_jsx("i", { className: "bi bi-person-circle", "aria-hidden": "true" }), _jsx("span", { className: "cr-usuario__nome", children: nome }), _jsx("i", { className: "bi bi-chevron-down cm-topbar__caret", "aria-hidden": "true" })] }), _jsxs("ul", { className: "cm-menu cm-menu--float cr-usuario__menu", id: idLista, "aria-label": rotulo, hidden: !aberto, style: posicao ?? undefined, ref: listaRef, children: [_jsxs("li", { className: "cr-usuario__quem", children: [_jsx("strong", { children: nome }), email && _jsx("span", { children: email })] }), _jsx("li", { children: _jsx("form", { method: "post", action: sair.url, children: _jsxs("button", { type: "submit", className: "cr-usuario__sair", children: [_jsx("i", { className: "bi bi-box-arrow-right", "aria-hidden": "true" }), _jsx("span", { children: sair.rotulo })] }) }) })] })] }));
}
