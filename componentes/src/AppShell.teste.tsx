import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { AppShell, type AppShellProps, type LinkDoShellProps } from './AppShell';
import { conferirAcessibilidade } from './axe';

const textos = {
    pularConteudo: 'Pular para o conteúdo',
    abrirNavegacao: 'Abrir navegação',
    fecharNavegacao: 'Fechar navegação',
    recolherNavegacao: 'Recolher navegação',
    navegacaoPrincipal: 'Navegação principal',
};

const props: AppShellProps = {
    nomeApp: 'Portal da loja',
    hrefInicio: '/pt-BR',
    tituloPagina: 'Início',
    itensNavegacao: [{ rotulo: 'Início', href: '/pt-BR', icone: 'bi-house-door', ativo: true }],
    versao: 'Versão 0.1.0 (dev)',
    textos,
    acoes: <button type="button">Ação</button>,
    children: <p>Conteúdo da página</p>,
};

/** Simula `matchMedia('(max-width: 920px)')`. */
function simularLargura(estreita: boolean) {
    vi.stubGlobal(
        'matchMedia',
        vi.fn((consulta: string) => ({
            matches: estreita,
            media: consulta,
            addEventListener: vi.fn(),
            removeEventListener: vi.fn(),
        })),
    );
}

function shell() {
    const elemento = document.querySelector('.cm-shell');
    if (!elemento) throw new Error('cm-shell ausente');
    return elemento;
}

function botaoMenu() {
    const elemento = document.querySelector<HTMLButtonElement>('.cm-topbar__menu');
    if (!elemento) throw new Error('cm-topbar__menu ausente');
    return elemento;
}

afterEach(() => {
    vi.unstubAllGlobals();
});

describe('AppShell (TC-01)', () => {
    it('o link de pular é o 1º focável e aponta para #conteudo, que aceita foco', async () => {
        simularLargura(false);
        render(<AppShell {...props} />);
        await userEvent.tab();
        const pular = screen.getByRole('link', { name: textos.pularConteudo });
        expect(document.activeElement).toBe(pular);
        expect(pular.getAttribute('href')).toBe('#conteudo');
        expect(pular.className).toBe('cm-skip');
        expect(document.getElementById('conteudo')?.getAttribute('tabindex')).toBe('-1');
    });

    it('tem as landmarks nav, header e main, e aria-current="page" só no item ativo', () => {
        simularLargura(false);
        render(
            <AppShell
                {...props}
                itensNavegacao={[
                    { rotulo: 'Início', href: '/pt-BR', icone: 'bi-house-door', ativo: true },
                    { rotulo: 'Lojas', href: '/pt-BR/lojas', icone: 'bi-shop', ativo: false },
                ]}
            />,
        );
        expect(screen.getByRole('navigation', { name: textos.navegacaoPrincipal })).toBeTruthy();
        expect(screen.getByRole('banner')).toBeTruthy();
        expect(screen.getByRole('main').className).toBe('cm-scroll');
        const ativo = screen.getByRole('link', { name: 'Início' });
        expect(ativo.getAttribute('aria-current')).toBe('page');
        expect(ativo.className).toBe('cm-nav__link is-active');
        expect(ativo.querySelector('i')?.className).toBe('bi bi-house-door');
        expect(screen.getByRole('link', { name: 'Lojas' }).getAttribute('aria-current')).toBeNull();
        expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Início');
        expect(document.querySelector('.cm-sidebar__foot')?.textContent).toBe('Versão 0.1.0 (dev)');
    });

    it("o conteúdo fica na casca única da página, e a página inicial ganha a marca-d'água", () => {
        simularLargura(false);
        const { rerender } = render(<AppShell {...props} />);
        const casca = document.querySelector('#conteudo > div');
        expect(casca?.className).toBe('cm-page');
        expect(casca?.textContent).toBe('Conteúdo da página');
        rerender(<AppShell {...props} paginaInicial />);
        expect(document.querySelector('#conteudo > div')?.className).toBe('cm-page cm-page--home');
    });

    it('não tem violação critical nem serious do axe', async () => {
        simularLargura(false);
        const { container } = render(<AppShell {...props} />);
        await conferirAcessibilidade(container);
    });
});

describe('AppShell (TC-02)', () => {
    it('até 920 px: o botão abre a lateral, o foco vai ao 1º link e o rótulo passa a fechar', async () => {
        simularLargura(true);
        render(<AppShell {...props} />);
        expect(botaoMenu().hidden).toBe(false);
        expect(botaoMenu().getAttribute('aria-label')).toBe(textos.abrirNavegacao);
        expect(botaoMenu().getAttribute('aria-controls')).toBe('navegacao');

        await userEvent.click(botaoMenu());
        expect(shell().classList.contains('cm-shell--overlay-open')).toBe(true);
        expect(document.activeElement).toBe(document.querySelector('#navegacao a'));
        expect(botaoMenu().getAttribute('aria-label')).toBe(textos.fecharNavegacao);
    });

    it('até 920 px: Esc fecha e o foco volta ao botão', async () => {
        simularLargura(true);
        render(<AppShell {...props} />);
        await userEvent.click(botaoMenu());
        await userEvent.keyboard('{Escape}');
        expect(shell().classList.contains('cm-shell--overlay-open')).toBe(false);
        expect(document.activeElement).toBe(botaoMenu());
        expect(botaoMenu().getAttribute('aria-label')).toBe(textos.abrirNavegacao);
    });

    it('até 920 px: clique no fundo fecha e o foco volta ao botão', async () => {
        simularLargura(true);
        render(<AppShell {...props} />);
        await userEvent.click(botaoMenu());
        const fundo = document.querySelector('.cm-shell__backdrop');
        if (!fundo) throw new Error('cm-shell__backdrop ausente');
        await userEvent.click(fundo);
        expect(shell().classList.contains('cm-shell--overlay-open')).toBe(false);
        expect(document.activeElement).toBe(botaoMenu());
    });

    it('acima de 920 px: o botão da lateral alterna cm-shell--collapsed, e o menu só aparece com a lateral recolhida', async () => {
        simularLargura(false);
        render(<AppShell {...props} />);
        expect(botaoMenu().hidden).toBe(true);

        await userEvent.click(screen.getByRole('button', { name: textos.recolherNavegacao }));
        expect(shell().classList.contains('cm-shell--collapsed')).toBe(true);
        expect(botaoMenu().hidden).toBe(false);
        expect(botaoMenu().getAttribute('aria-label')).toBe(textos.abrirNavegacao);
        expect(document.activeElement).toBe(botaoMenu());

        await userEvent.click(botaoMenu());
        expect(shell().classList.contains('cm-shell--collapsed')).toBe(false);
        expect(botaoMenu().hidden).toBe(true);
        expect(shell().classList.contains('cm-shell--overlay-open')).toBe(false);
    });

    it('acima de 920 px: recolher mede a lateral em px para animar, e a medida sai depois de abrir', async () => {
        simularLargura(false);
        render(<AppShell {...props} />);
        const lateral = document.querySelector<HTMLElement>('.cm-sidebar');
        if (!lateral) throw new Error('cm-sidebar ausente');
        vi.spyOn(lateral, 'getBoundingClientRect').mockReturnValue({ width: 248 } as DOMRect);

        await userEvent.click(screen.getByRole('button', { name: textos.recolherNavegacao }));
        expect(shell().className).toBe('cm-shell cr-shell--medida cm-shell--collapsed');
        expect((shell() as HTMLElement).style.getPropertyValue('--cr-lateral-w')).toBe('248px');

        await userEvent.click(botaoMenu());
        expect(shell().className).toBe('cm-shell cr-shell--medida');
        await waitFor(() => expect(shell().className).toBe('cm-shell'));
        expect((shell() as HTMLElement).style.getPropertyValue('--cr-lateral-w')).toBe('');
    });

    it('a marca aponta para hrefInicio', () => {
        simularLargura(false);
        render(<AppShell {...props} hrefInicio="/en" />);
        const marca = screen.getByRole('link', { name: props.nomeApp });
        expect(marca.getAttribute('href')).toBe('/en');
        expect(marca.className).toBe('cm-sidebar__brand');
    });

    it('renderiza sem window.matchMedia sem lançar e sem as classes de estado', () => {
        vi.stubGlobal('matchMedia', undefined);
        render(<AppShell {...props} />);
        expect(shell().className).toBe('cm-shell');
        expect(botaoMenu().hidden).toBe(false);
        expect(botaoMenu().getAttribute('aria-label')).toBe(textos.abrirNavegacao);
    });

    it('o HTML do servidor não tem classe de estado e mostra o botão do menu sem hidden', () => {
        simularLargura(false);
        const html = renderToString(<AppShell {...props} />);
        expect(html).toContain('class="cm-shell"');
        expect(html).not.toContain('cm-shell--collapsed');
        expect(html).not.toContain('cm-shell--overlay-open');
        expect(html).toMatch(
            /<button[^>]*class="cm-topbar__menu"[^>]*aria-label="Abrir navegação"(?![^>]*hidden)[^>]*>/,
        );
    });

    it('com o link do app, a marca e a navegação usam o componente dele', () => {
        simularLargura(false);
        function LinkDoApp({ children, ...resto }: LinkDoShellProps) {
            return (
                <a data-link-do-app="" {...resto}>
                    {children}
                </a>
            );
        }
        render(<AppShell {...props} link={LinkDoApp} />);
        const marca = screen.getByRole('link', { name: props.nomeApp });
        expect(marca.hasAttribute('data-link-do-app')).toBe(true);
        expect(marca.className).toBe('cm-sidebar__brand');
        const item = screen.getByRole('link', { name: 'Início' });
        expect(item.hasAttribute('data-link-do-app')).toBe(true);
        expect(item.className).toBe('cm-nav__link is-active');
        expect(item.getAttribute('aria-current')).toBe('page');
        expect(item.getAttribute('href')).toBe('/pt-BR');
    });

    it('até 920 px: escolher um item da navegação fecha a lateral sobreposta', async () => {
        simularLargura(true);
        // O jsdom não navega; o link do app impede a navegação, como o Link do Next.js faz.
        function LinkSemNavegar({ href, className, children, onClick, ...resto }: LinkDoShellProps) {
            return (
                <a
                    href={href}
                    className={className}
                    {...resto}
                    onClick={(evento) => {
                        evento.preventDefault();
                        onClick?.();
                    }}
                >
                    {children}
                </a>
            );
        }
        render(<AppShell {...props} link={LinkSemNavegar} />);
        await userEvent.click(botaoMenu());
        expect(shell().classList.contains('cm-shell--overlay-open')).toBe(true);
        await userEvent.click(screen.getByRole('link', { name: 'Início' }));
        expect(shell().classList.contains('cm-shell--overlay-open')).toBe(false);
    });

    it('não tem violação critical nem serious do axe com a lateral aberta sobre o conteúdo', async () => {
        simularLargura(true);
        const { container } = render(<AppShell {...props} />);
        await act(async () => botaoMenu().click());
        await conferirAcessibilidade(container);
    });
});
