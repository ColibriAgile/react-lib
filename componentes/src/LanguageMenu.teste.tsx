import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { conferirAcessibilidade } from './axe';
import { LanguageMenu, type LanguageMenuProps } from './LanguageMenu';

const idiomas = [
    { codigo: 'pt-BR', nome: 'Português (Brasil)', href: '/pt-BR/x?a=1#h' },
    { codigo: 'en', nome: 'English', href: '/en/x?a=1#h' },
    { codigo: 'es', nome: 'Español', href: '/es/x?a=1#h' },
];

function renderizar(extra: Partial<LanguageMenuProps> = {}) {
    return render(
        <div>
            <LanguageMenu rotulo="Idioma" idiomaAtivo="pt-BR" idiomas={idiomas} {...extra} />
            <p>Fora do menu</p>
        </div>,
    );
}

/** O nome acessível do botão é `<rótulo>: <sigla>` (AUTO-11). */
function botao(sigla = 'PT-BR') {
    return screen.getByRole('button', { name: `Idioma: ${sigla}` });
}

function lista() {
    const elemento = document.querySelector<HTMLUListElement>('ul.cm-menu');
    if (!elemento) throw new Error('lista ausente');
    return elemento;
}

/** O jsdom não navega; o teste impede a navegação para não poluir o console. */
function impedirNavegacao(evento: MouseEvent) {
    evento.preventDefault();
}

beforeEach(() => {
    sessionStorage.clear();
    window.history.replaceState(null, '', '/pt-BR/x?a=1#h');
    document.addEventListener('click', impedirNavegacao);
});

afterEach(() => {
    document.removeEventListener('click', impedirNavegacao);
    vi.restoreAllMocks();
});

describe('LanguageMenu (TC-05)', () => {
    it('o botão tem aria-expanded, aria-controls, aria-label com rótulo e sigla, title = rótulo, e a sigla em maiúsculas', () => {
        renderizar();
        expect(botao().getAttribute('aria-expanded')).toBe('false');
        expect(botao().getAttribute('aria-label')).toBe('Idioma: PT-BR');
        expect(botao().getAttribute('title')).toBe('Idioma');
        expect(botao().getAttribute('aria-controls')).toBe(lista().id);
        expect(botao().textContent).toBe('PT-BR');
        expect(botao().className).toBe('cm-topbar__action');
        expect(lista().hidden).toBe(true);
        expect(lista().className).toBe('cm-menu cm-menu--float');
        expect(document.querySelector('[role="menu"], [role="menuitem"]')).toBeNull();
    });

    it('abre a lista de links com lang e hreflang, e o idioma ativo marcado', async () => {
        renderizar();
        await userEvent.click(botao());
        expect(botao().getAttribute('aria-expanded')).toBe('true');
        expect(lista().hidden).toBe(false);
        const ingles = screen.getByRole('link', { name: 'English' });
        expect(ingles.getAttribute('lang')).toBe('en');
        expect(ingles.getAttribute('hreflang')).toBe('en');
        expect(ingles.getAttribute('href')).toBe('/en/x?a=1#h');
        expect(screen.getByRole('link', { name: 'Português (Brasil)' }).closest('li')?.className).toBe('is-active');
        expect(ingles.closest('li')?.className).toBe('');
    });

    it('Esc fecha a lista e o foco volta ao botão', async () => {
        renderizar();
        await userEvent.click(botao());
        await userEvent.tab();
        expect(document.activeElement).toBe(screen.getByRole('link', { name: 'Português (Brasil)' }));
        await userEvent.keyboard('{Escape}');
        expect(lista().hidden).toBe(true);
        expect(document.activeElement).toBe(botao());
    });

    it('clique fora fecha a lista e o foco volta ao botão', async () => {
        renderizar();
        await userEvent.click(botao());
        await userEvent.click(screen.getByText('Fora do menu'));
        expect(lista().hidden).toBe(true);
        expect(botao().getAttribute('aria-expanded')).toBe('false');
        expect(document.activeElement).toBe(botao());
    });

    it('o clique num idioma chama aoEscolherIdioma e grava o href de destino em cm-idioma-foco', async () => {
        const aoEscolherIdioma = vi.fn();
        renderizar({ aoEscolherIdioma });
        await userEvent.click(botao());
        await userEvent.click(screen.getByRole('link', { name: 'English' }));
        expect(aoEscolherIdioma).toHaveBeenCalledWith('en');
        expect(sessionStorage.getItem('cm-idioma-foco')).toBe('/en/x?a=1#h');
    });

    it('o clique com Ctrl chama aoEscolherIdioma, mas não grava cm-idioma-foco', async () => {
        const aoEscolherIdioma = vi.fn();
        renderizar({ aoEscolherIdioma });
        await userEvent.click(botao());
        fireEvent.click(screen.getByRole('link', { name: 'Español' }), { ctrlKey: true });
        expect(aoEscolherIdioma).toHaveBeenCalledWith('es');
        expect(sessionStorage.getItem('cm-idioma-foco')).toBeNull();
    });

    it('na montagem, com o caminho atual igual ao gravado, foca o botão e apaga a chave', () => {
        window.history.replaceState(null, '', '/en/x?a=1#h');
        sessionStorage.setItem('cm-idioma-foco', '/en/x?a=1#h');
        renderizar({ idiomaAtivo: 'en' });
        expect(document.activeElement).toBe(botao('EN'));
        expect(sessionStorage.getItem('cm-idioma-foco')).toBeNull();
    });

    it('na montagem, com o caminho atual diferente do gravado, não foca o botão e apaga a chave', () => {
        window.history.replaceState(null, '', '/pt-BR/outra');
        sessionStorage.setItem('cm-idioma-foco', '/en/x?a=1#h');
        renderizar();
        expect(document.activeElement).not.toBe(botao());
        expect(sessionStorage.getItem('cm-idioma-foco')).toBeNull();
    });

    it('não tem violação critical nem serious do axe, com a lista fechada e aberta', async () => {
        const { container } = renderizar();
        await conferirAcessibilidade(container);
        await userEvent.click(botao());
        await conferirAcessibilidade(container);
    });
});
