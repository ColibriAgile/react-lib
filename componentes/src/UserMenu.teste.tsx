import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { conferirAcessibilidade } from './axe';
import { UserMenu, type UserMenuProps } from './UserMenu';

const props: UserMenuProps = {
    rotulo: 'Sua conta',
    nome: 'Júlia Andrade',
    email: 'julia@colibri.com.br',
    sair: { rotulo: 'Sair', url: '/api/sessao/saida' },
};

function renderizar(extra: Partial<UserMenuProps> = {}) {
    return render(
        <div>
            <UserMenu {...props} {...extra} />
            <button type="button">Fora do menu</button>
        </div>,
    );
}

function botao() {
    return screen.getByRole('button', { name: /^Sua conta: / });
}

function lista() {
    const elemento = document.querySelector<HTMLUListElement>('ul.cr-usuario__menu');
    if (!elemento) throw new Error('lista ausente');
    return elemento;
}

describe('UserMenu', () => {
    it('o botão mostra o nome, e o nome acessível tem o rótulo e o nome', () => {
        renderizar();
        expect(botao().getAttribute('aria-label')).toBe('Sua conta: Júlia Andrade');
        expect(botao().getAttribute('title')).toBe('Sua conta');
        expect(botao().textContent).toBe('Júlia Andrade');
        expect(botao().className).toBe('cm-topbar__action cr-usuario');
        expect(botao().getAttribute('aria-expanded')).toBe('false');
        expect(botao().getAttribute('aria-controls')).toBe(lista().id);
        expect(lista().hidden).toBe(true);
    });

    it('separa a conta das outras ações com a linha vertical do kit, antes do botão', () => {
        renderizar();
        const divisor = botao().previousElementSibling;
        expect(divisor?.className).toBe('cm-topbar__divider');
        expect(divisor?.getAttribute('aria-hidden')).toBe('true');
    });

    it('com separador={false}, fica sem a linha', () => {
        renderizar({ separador: false });
        expect(document.querySelector('.cm-topbar__divider')).toBeNull();
    });

    it('abre a lista com o nome, o e-mail e o Sair, que é um POST na URL de saída', async () => {
        renderizar();
        await userEvent.click(botao());
        expect(botao().getAttribute('aria-expanded')).toBe('true');
        expect(lista().hidden).toBe(false);
        expect(lista().className).toBe('cm-menu cm-menu--float cr-usuario__menu');
        expect(lista().getAttribute('aria-label')).toBe('Sua conta');

        const quem = lista().querySelector('.cr-usuario__quem');
        expect(quem?.querySelector('strong')?.textContent).toBe('Júlia Andrade');
        expect(quem?.querySelector('span')?.textContent).toBe('julia@colibri.com.br');

        const sair = screen.getByRole('button', { name: 'Sair' });
        expect(sair.getAttribute('type')).toBe('submit');
        const formulario = sair.closest('form');
        expect(formulario?.getAttribute('method')).toBe('post');
        expect(formulario?.getAttribute('action')).toBe('/api/sessao/saida');
    });

    it('sem e-mail, o topo da lista mostra só o nome', async () => {
        renderizar({ email: undefined });
        await userEvent.click(botao());
        expect(lista().querySelector('.cr-usuario__quem')?.children).toHaveLength(1);
    });

    it('Esc fecha a lista com o foco de volta no botão', async () => {
        renderizar();
        await userEvent.click(botao());
        await userEvent.keyboard('{Escape}');
        expect(lista().hidden).toBe(true);
        expect(document.activeElement).toBe(botao());
    });

    it('clique fora fecha a lista', async () => {
        renderizar();
        await userEvent.click(botao());
        await userEvent.click(screen.getByRole('button', { name: 'Fora do menu' }));
        expect(lista().hidden).toBe(true);
    });

    it('não tem violação critical nem serious do axe, fechado e aberto', async () => {
        const { container } = renderizar();
        await conferirAcessibilidade(container);
        await act(async () => botao().click());
        await conferirAcessibilidade(container);
    });
});
