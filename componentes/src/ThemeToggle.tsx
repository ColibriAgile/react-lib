'use client';

import { useEffect, useSyncExternalStore } from 'react';

export interface ThemeToggleProps {
    textos: { ativarEscuro: string; ativarClaro: string };
}

type Tema = 'light' | 'dark';

const CHAVE_TEMA = 'cm-theme';

function lerEscolha(): Tema | null {
    try {
        const valor = localStorage.getItem(CHAVE_TEMA);
        return valor === 'dark' || valor === 'light' ? valor : null;
    } catch {
        return null;
    }
}

function lerTema(): Tema {
    return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
}

function temaDoServidor(): Tema {
    return 'light';
}

function assinarTema(aoMudar: () => void) {
    const observador = new MutationObserver(aoMudar);
    observador.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => observador.disconnect();
}

/**
 * Botão de tema da barra superior (DEC-08). O 1º render (servidor e hidratação) é sempre o estado claro, igual ao
 * HTML do servidor; depois da hidratação, o botão lê `data-theme` de `<html>` e acompanha cada mudança do atributo.
 * Sem escolha gravada, segue a mudança do sistema.
 */
export function ThemeToggle({ textos }: ThemeToggleProps) {
    const tema = useSyncExternalStore(assinarTema, lerTema, temaDoServidor);

    useEffect(() => {
        if (typeof window.matchMedia !== 'function') return;
        const consulta = window.matchMedia('(prefers-color-scheme: dark)');
        const aoMudarSistema = (evento: MediaQueryListEvent) => {
            if (lerEscolha() !== null) return;
            document.documentElement.setAttribute('data-theme', evento.matches ? 'dark' : 'light');
        };
        consulta.addEventListener('change', aoMudarSistema);
        return () => consulta.removeEventListener('change', aoMudarSistema);
    }, []);

    const proximo: Tema = tema === 'dark' ? 'light' : 'dark';
    const rotulo = proximo === 'dark' ? textos.ativarEscuro : textos.ativarClaro;

    function trocar() {
        document.documentElement.setAttribute('data-theme', proximo);
        try {
            localStorage.setItem(CHAVE_TEMA, proximo);
        } catch {
            // Armazenamento bloqueado: a troca vale só nesta página.
        }
    }

    return (
        <button type="button" className="cm-topbar__action" aria-label={rotulo} title={rotulo} onClick={trocar}>
            <i className={`bi ${tema === 'dark' ? 'bi-sun' : 'bi-moon'}`} aria-hidden="true" />
        </button>
    );
}
