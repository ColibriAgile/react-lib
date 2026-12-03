// Gerado de src/ por scripts/gerar-js.mjs. Não edite: mude o src e rode `pnpm build:js`.
'use client';
import { jsx as _jsx } from "react/jsx-runtime";
import { useEffect, useSyncExternalStore } from 'react';
const CHAVE_TEMA = 'cm-theme';
function lerEscolha() {
    try {
        const valor = localStorage.getItem(CHAVE_TEMA);
        return valor === 'dark' || valor === 'light' ? valor : null;
    }
    catch {
        return null;
    }
}
function lerTema() {
    return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
}
function temaDoServidor() {
    return 'light';
}
function assinarTema(aoMudar) {
    const observador = new MutationObserver(aoMudar);
    observador.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => observador.disconnect();
}
/**
 * Botão de tema da barra superior (DEC-08). O 1º render (servidor e hidratação) é sempre o estado claro, igual ao
 * HTML do servidor; depois da hidratação, o botão lê `data-theme` de `<html>` e acompanha cada mudança do atributo.
 * Sem escolha gravada, segue a mudança do sistema.
 */
export function ThemeToggle({ textos }) {
    const tema = useSyncExternalStore(assinarTema, lerTema, temaDoServidor);
    useEffect(() => {
        if (typeof window.matchMedia !== 'function')
            return;
        const consulta = window.matchMedia('(prefers-color-scheme: dark)');
        const aoMudarSistema = (evento) => {
            if (lerEscolha() !== null)
                return;
            document.documentElement.setAttribute('data-theme', evento.matches ? 'dark' : 'light');
        };
        consulta.addEventListener('change', aoMudarSistema);
        return () => consulta.removeEventListener('change', aoMudarSistema);
    }, []);
    const proximo = tema === 'dark' ? 'light' : 'dark';
    const rotulo = proximo === 'dark' ? textos.ativarEscuro : textos.ativarClaro;
    function trocar() {
        document.documentElement.setAttribute('data-theme', proximo);
        try {
            localStorage.setItem(CHAVE_TEMA, proximo);
        }
        catch {
            // Armazenamento bloqueado: a troca vale só nesta página.
        }
    }
    return (_jsx("button", { type: "button", className: "cm-topbar__action", "aria-label": rotulo, title: rotulo, onClick: trocar, children: _jsx("i", { className: `bi ${tema === 'dark' ? 'bi-sun' : 'bi-moon'}`, "aria-hidden": "true" }) }));
}
