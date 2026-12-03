import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { conferirAcessibilidade } from './axe';
import { ThemeToggle } from './ThemeToggle';

const textos = { ativarEscuro: 'Ativar tema escuro', ativarClaro: 'Ativar tema claro' };

type Ouvinte = (evento: MediaQueryListEvent) => void;

/** Simula `matchMedia` e devolve uma função que dispara a mudança de tema do sistema. */
function simularSistema(escuro: boolean) {
    const ouvintes = new Set<Ouvinte>();
    vi.stubGlobal(
        'matchMedia',
        vi.fn((consulta: string) => ({
            matches: escuro,
            media: consulta,
            addEventListener: (_tipo: string, ouvinte: Ouvinte) => ouvintes.add(ouvinte),
            removeEventListener: (_tipo: string, ouvinte: Ouvinte) => ouvintes.delete(ouvinte),
        })),
    );
    return async (novoEscuro: boolean) => {
        await act(async () => {
            for (const ouvinte of ouvintes) ouvinte({ matches: novoEscuro } as MediaQueryListEvent);
        });
    };
}

function botao() {
    return screen.getByRole('button');
}

async function esperarRotulo(rotulo: string) {
    await waitFor(() => expect(botao().getAttribute('aria-label')).toBe(rotulo));
}

describe('ThemeToggle (TC-03)', () => {
    beforeEach(() => {
        document.documentElement.setAttribute('data-theme', 'light');
        localStorage.clear();
    });

    afterEach(() => {
        vi.restoreAllMocks();
        vi.unstubAllGlobals();
    });

    it('no tema claro diz o tema que vai ligar (escuro) no aria-label e no title', () => {
        simularSistema(false);
        render(<ThemeToggle textos={textos} />);
        expect(botao().getAttribute('aria-label')).toBe(textos.ativarEscuro);
        expect(botao().getAttribute('title')).toBe(textos.ativarEscuro);
        expect(botao().querySelector('i')?.className).toBe('bi bi-moon');
        expect(botao().className).toBe('cm-topbar__action');
    });

    it('no tema escuro diz o tema que vai ligar (claro) e mostra o sol', () => {
        simularSistema(false);
        document.documentElement.setAttribute('data-theme', 'dark');
        render(<ThemeToggle textos={textos} />);
        expect(botao().getAttribute('aria-label')).toBe(textos.ativarClaro);
        expect(botao().getAttribute('title')).toBe(textos.ativarClaro);
        expect(botao().querySelector('i')?.className).toBe('bi bi-sun');
    });

    it('o clique troca data-theme em <html>, grava cm-theme e troca o rótulo', async () => {
        simularSistema(false);
        render(<ThemeToggle textos={textos} />);
        await userEvent.click(botao());
        expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
        expect(localStorage.getItem('cm-theme')).toBe('dark');
        await esperarRotulo(textos.ativarClaro);
        expect(botao().querySelector('i')?.className).toBe('bi bi-sun');

        await userEvent.click(botao());
        expect(document.documentElement.getAttribute('data-theme')).toBe('light');
        expect(localStorage.getItem('cm-theme')).toBe('light');
        await esperarRotulo(textos.ativarEscuro);
    });

    it('sem escolha gravada, segue o evento change do sistema', async () => {
        const mudarSistema = simularSistema(false);
        render(<ThemeToggle textos={textos} />);
        await mudarSistema(true);
        expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
        await esperarRotulo(textos.ativarClaro);
        await mudarSistema(false);
        expect(document.documentElement.getAttribute('data-theme')).toBe('light');
        await esperarRotulo(textos.ativarEscuro);
    });

    it('com escolha gravada, não segue o sistema', async () => {
        const mudarSistema = simularSistema(false);
        render(<ThemeToggle textos={textos} />);
        await userEvent.click(botao());
        expect(localStorage.getItem('cm-theme')).toBe('dark');
        await mudarSistema(false);
        expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
        await esperarRotulo(textos.ativarClaro);
    });

    it('com o armazenamento bloqueado, o clique ainda troca o tema da página', async () => {
        simularSistema(false);
        vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
            throw new Error('armazenamento bloqueado');
        });
        render(<ThemeToggle textos={textos} />);
        await userEvent.click(botao());
        expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
        await esperarRotulo(textos.ativarClaro);
    });

    it('renderiza sem window.matchMedia (como no servidor) sem lançar', () => {
        vi.stubGlobal('matchMedia', undefined);
        render(<ThemeToggle textos={textos} />);
        expect(botao().getAttribute('aria-label')).toBe(textos.ativarEscuro);
    });

    it('com data-theme="dark" antes da montagem, o HTML do servidor é o claro e a hidratação corrige sem erro', async () => {
        simularSistema(false);
        document.documentElement.setAttribute('data-theme', 'dark');
        const html = renderToString(<ThemeToggle textos={textos} />);
        expect(html).toContain(textos.ativarEscuro);
        expect(html).not.toContain(textos.ativarClaro);

        const container = document.createElement('div');
        container.innerHTML = html;
        document.body.appendChild(container);
        const erros = vi.spyOn(console, 'error');
        const raiz = await act(async () => hydrateRoot(container, <ThemeToggle textos={textos} />));

        const hidratado = container.querySelector('button');
        expect(hidratado?.getAttribute('aria-label')).toBe(textos.ativarClaro);
        expect(hidratado?.querySelector('i')?.className).toBe('bi bi-sun');
        expect(erros).not.toHaveBeenCalled();

        act(() => raiz.unmount());
        container.remove();
    });

    it('não tem violação critical nem serious do axe nos 2 temas', async () => {
        simularSistema(false);
        const { container, unmount } = render(<ThemeToggle textos={textos} />);
        await conferirAcessibilidade(container);
        unmount();

        document.documentElement.setAttribute('data-theme', 'dark');
        const escuro = render(<ThemeToggle textos={textos} />);
        await conferirAcessibilidade(escuro.container);
    });
});
