// Gerado de src/ por scripts/gerar-js.mjs. Não edite: mude o src e rode `pnpm build:js`.
'use client';
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useId } from 'react';
import { useMenuFlutuante } from './menuFlutuante.js';
import { Tag } from './Tag.js';
/**
 * Seletor de loja da barra superior: cada acesso é uma loja, e quem tem mais de uma troca por aqui. É um botão com o
 * nome da loja em uso que abre uma lista de links (sem `role="menu"`, como o `LanguageMenu`), com o estado de cada loja
 * e a atual marcada. Com uma loja só, mostra o nome, sem botão. Vai nas `acoes` do `AppShell`, antes do tema.
 */
export function StoreSelector({ rotulo, lojas, lojaAtiva, titulo, dica, aoEscolherLoja }) {
    const idLista = useId();
    const { aberto, posicao, alternar, botaoRef, listaRef } = useMenuFlutuante();
    const ativa = lojas.find((loja) => loja.id === lojaAtiva) ?? lojas[0];
    if (!ativa)
        return null;
    if (lojas.length === 1) {
        return (_jsxs("span", { className: "cm-topbar__action cr-seletor cr-seletor--unica", title: ativa.nome, children: [_jsx("i", { className: "bi bi-shop", "aria-hidden": "true" }), _jsx("span", { children: ativa.nome })] }));
    }
    return (_jsxs(_Fragment, { children: [_jsxs("button", { type: "button", className: "cm-topbar__action cr-seletor", "aria-expanded": aberto, "aria-controls": idLista, "aria-label": `${rotulo}: ${ativa.nome}`, title: rotulo, onClick: alternar, ref: botaoRef, children: [_jsx("i", { className: "bi bi-shop", "aria-hidden": "true" }), _jsx("span", { children: ativa.nome }), _jsx("i", { className: "bi bi-chevron-down cm-topbar__caret", "aria-hidden": "true" })] }), _jsxs("ul", { className: "cm-menu cm-menu--float cr-seletor__menu", id: idLista, "aria-label": titulo ?? rotulo, hidden: !aberto, style: posicao ?? undefined, ref: listaRef, children: [titulo && (_jsx("li", { className: "cm-menu__title", "aria-hidden": "true", children: titulo })), lojas.map((loja) => {
                        const atual = loja.id === ativa.id;
                        return (_jsx("li", { className: atual ? 'is-active' : undefined, children: _jsxs("a", { href: loja.href, "aria-current": atual ? 'true' : undefined, title: loja.nome, onClick: () => aoEscolherLoja?.(loja.id), children: [_jsx("span", { className: "cr-seletor__nome", children: loja.nome }), _jsxs("span", { className: "cr-seletor__fim", children: [loja.estado && _jsx(Tag, { tom: loja.estado.tom, children: loja.estado.rotulo }), _jsx("i", { className: "bi bi-check2 cr-seletor__marca", "aria-hidden": "true" })] })] }) }, loja.id));
                    }), dica && _jsx("li", { className: "cm-menu__hint", children: dica })] })] }));
}
