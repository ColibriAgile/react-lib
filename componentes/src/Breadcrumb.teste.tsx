import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { AppShell } from './AppShell';
import { conferirAcessibilidade } from './axe';
import { Breadcrumb, type LinkDaTrilhaProps } from './Breadcrumb';

const TRILHA = [
    { rotulo: 'Lojas', href: '/lojas' },
    { rotulo: 'Bella Massa · Centro', href: '/lojas/123' },
];

describe('Breadcrumb', () => {
    it('os níveis com link, na ordem, e a página atual sem link', () => {
        render(<Breadcrumb itens={TRILHA} atual="Editar" />);
        const trilha = screen.getByRole('navigation', { name: 'Trilha' });
        const itens = within(trilha).getAllByRole('listitem');
        expect(itens.map((item) => item.textContent)).toEqual(['Lojas', 'Bella Massa · Centro', 'Editar']);
        expect(within(trilha).getByRole('link', { name: 'Lojas' }).getAttribute('href')).toBe('/lojas');
        expect(within(trilha).getByText('Editar').getAttribute('aria-current')).toBe('page');
        expect(within(trilha).queryByRole('link', { name: 'Editar' })).toBeNull();
    });

    it('a seta de voltar só existe no nível de cima', () => {
        const { container } = render(<Breadcrumb itens={TRILHA} />);
        const setas = container.querySelectorAll('.cr-trilha__voltar');
        expect(setas).toHaveLength(1);
        expect(setas[0]?.closest('a')?.getAttribute('href')).toBe('/lojas/123');
    });

    it('usa o link do app', () => {
        function LinkDoApp({ href, className, children }: LinkDaTrilhaProps) {
            return (
                <a href={href} className={className} data-app="sim">
                    {children}
                </a>
            );
        }
        render(<Breadcrumb itens={TRILHA.slice(0, 1)} link={LinkDoApp} />);
        expect(screen.getByRole('link', { name: 'Lojas' }).getAttribute('data-app')).toBe('sim');
    });

    it('sem nível e sem página atual, não mostra nada', () => {
        const { container } = render(<Breadcrumb itens={[]} />);
        expect(container.innerHTML).toBe('');
    });

    it('não tem violação critical nem serious do axe', async () => {
        const { container } = render(<Breadcrumb itens={TRILHA} atual="Editar" />);
        await conferirAcessibilidade(container);
    });
});

describe('AppShell com trilha', () => {
    const props = {
        nomeApp: 'Colibri Delivery Admin',
        hrefInicio: '/inicio',
        itensNavegacao: [{ rotulo: 'Lojas', href: '/lojas', icone: 'bi-shop', ativo: true }],
        versao: 'Versão 0.1.0',
        textos: {
            pularConteudo: 'Pular para o conteúdo',
            abrirNavegacao: 'Abrir navegação',
            fecharNavegacao: 'Fechar navegação',
            recolherNavegacao: 'Recolher navegação',
            navegacaoPrincipal: 'Navegação principal',
        },
        acoes: null,
        children: <p>Conteúdo</p>,
    };

    it('mostra a trilha antes do título, na barra superior', () => {
        const { container } = render(<AppShell {...props} tituloPagina="Nova loja" trilha={TRILHA.slice(0, 1)} />);
        const barra = container.querySelector('.cm-topbar') as HTMLElement;
        const trilha = within(barra).getByRole('navigation', { name: 'Trilha' });
        expect(within(trilha).getByRole('link', { name: 'Lojas' }).getAttribute('href')).toBe('/lojas');
        expect(trilha.nextElementSibling?.outerHTML).toBe('<h1 class="cm-topbar__title">Nova loja</h1>');
    });

    it('sem trilha, a barra fica só com o título', () => {
        const { container } = render(<AppShell {...props} tituloPagina="Lojas" />);
        expect(container.querySelector('.cm-topbar .cr-trilha')).toBeNull();
    });

    it('o rótulo da trilha vem dos textos', () => {
        render(
            <AppShell
                {...props}
                textos={{ ...props.textos, trilha: 'Você está em' }}
                tituloPagina="Nova loja"
                trilha={TRILHA.slice(0, 1)}
            />,
        );
        expect(screen.getByRole('navigation', { name: 'Você está em' })).toBeTruthy();
    });
});
