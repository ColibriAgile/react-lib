// Gerado de src/ por scripts/gerar-js.mjs. Não edite: mude o src e rode `pnpm build:js`.
'use client';
import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useId } from 'react';
import { useMenuFlutuante } from './menuFlutuante.js';
const CHAVE_FOCO = 'cm-idioma-foco';
function caminhoAtual() {
    return window.location.pathname + window.location.search + window.location.hash;
}
/**
 * Menu de idioma da barra superior (DEC-07): botão que abre uma lista de links, sem `role="menu"`.
 * Esc e clique fora fecham com o foco no botão. Depois da troca, a página nova devolve o foco ao botão
 * pela chave `cm-idioma-foco` do `sessionStorage`.
 */
export function LanguageMenu({ rotulo, idiomaAtivo, idiomas, aoEscolherIdioma }) {
    const idLista = useId();
    const { aberto, posicao, alternar, botaoRef, listaRef } = useMenuFlutuante();
    useEffect(() => {
        let gravado = null;
        try {
            gravado = sessionStorage.getItem(CHAVE_FOCO);
            sessionStorage.removeItem(CHAVE_FOCO);
        }
        catch {
            return;
        }
        if (gravado !== null && gravado === caminhoAtual())
            botaoRef.current?.focus();
    }, [botaoRef]);
    function aoEscolher(evento, idioma) {
        const semModificador = evento.button === 0 && !evento.ctrlKey && !evento.metaKey && !evento.shiftKey && !evento.altKey;
        if (semModificador) {
            try {
                sessionStorage.setItem(CHAVE_FOCO, idioma.href);
            }
            catch {
                // Armazenamento bloqueado: a página nova não devolve o foco ao botão.
            }
        }
        aoEscolherIdioma?.(idioma.codigo);
    }
    const sigla = idiomaAtivo.toUpperCase();
    return (_jsxs(_Fragment, { children: [_jsxs("button", { type: "button", className: "cm-topbar__action", "aria-expanded": aberto, "aria-controls": idLista, "aria-label": `${rotulo}: ${sigla}`, title: rotulo, onClick: alternar, ref: botaoRef, children: [_jsx("i", { className: "bi bi-translate", "aria-hidden": "true" }), _jsx("span", { children: sigla }), _jsx("i", { className: "bi bi-chevron-down cm-topbar__caret", "aria-hidden": "true" })] }), _jsx("ul", { className: "cm-menu cm-menu--float", id: idLista, hidden: !aberto, style: posicao ?? undefined, ref: listaRef, children: idiomas.map((idioma) => (_jsx("li", { className: idioma.codigo === idiomaAtivo ? 'is-active' : undefined, children: _jsxs("a", { href: idioma.href, lang: idioma.codigo, hrefLang: idioma.codigo, onClick: (evento) => aoEscolher(evento, idioma), children: [_jsx("span", { children: idioma.nome }), idioma.codigo === idiomaAtivo ? _jsx("i", { className: "bi bi-check2", "aria-hidden": "true" }) : null] }) }, idioma.codigo))) })] }));
}
