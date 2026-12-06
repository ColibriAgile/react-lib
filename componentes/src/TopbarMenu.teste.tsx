import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { conferirAcessibilidade } from './axe';
import { TopbarMenu, type OpcaoTopbarMenu } from './TopbarMenu';

function opcoes(aoEscolher: () => void = () => {}): OpcaoTopbarMenu[] {
    return [
        { chave: 'a', rotulo: 'Loja Centro', selecionada: true, aoEscolher },
        { chave: 'b', rotulo: 'Loja Norte', aoEscolher },
    ];
}

function renderizar(lista: OpcaoTopbarMenu[] = opcoes(), icone = 'bi-shop') {
    return render(
        <div>
            <TopbarMenu rotulo="Loja" texto="Loja Centro" icone={icone} opcoes={lista} />
            <p>Fora do menu</p>
        </div>,
    );
}

function botao() {
    return screen.getByRole('button', { name: 'Loja: Loja Centro' });
}

function lista() {
    const elemento = document.querySelector<HTMLUListElement>('ul.cm-menu');
    if (!elemento) throw new Error('lista ausente');
    return elemento;
}

describe('TopbarMenu', () => {
    it('começa fechado, com o texto visível dentro do nome acessível e o ícone opcional', () => {
        renderizar();
        expect(lista().hidden).toBe(true);
        expect(botao().getAttribute('aria-expanded')).toBe('false');
        expect(botao().getAttribute('aria-controls')).toBe(lista().id);
        expect(botao().getAttribute('title')).toBe('Loja');
        expect(botao().className).toBe('cm-topbar__action');
        expect(botao().querySelector('.bi-shop')).toBeTruthy();
    });

    it('sem ícone, mostra só o texto e a seta', () => {
        renderizar(opcoes(), '');
        expect(botao().querySelectorAll('i')).toHaveLength(1);
        expect(botao().querySelector('.cm-topbar__caret')).toBeTruthy();
    });

    it('abre ao clicar e marca a opção em uso com is-active, aria-current e o check', async () => {
        renderizar();
        await userEvent.click(botao());
        expect(lista().hidden).toBe(false);
        expect(botao().getAttribute('aria-expanded')).toBe('true');
        const itens = lista().querySelectorAll('li');
        expect(itens[0]?.className).toBe('is-active');
        expect(itens[0]?.querySelector('button')?.getAttribute('aria-current')).toBe('true');
        expect(itens[0]?.querySelector('.bi-check2')).toBeTruthy();
        expect(itens[1]?.querySelector('button')?.getAttribute('aria-current')).toBeNull();
        expect(itens[1]?.querySelector('.bi-check2')).toBeNull();
    });

    it('escolher uma opção chama a função, fecha a lista e devolve o foco ao botão', async () => {
        const aoEscolher = vi.fn();
        renderizar([
            { chave: 'a', rotulo: 'Loja Centro', selecionada: true, aoEscolher: () => {} },
            { chave: 'b', rotulo: 'Loja Norte', aoEscolher },
        ]);
        await userEvent.click(botao());
        await userEvent.click(screen.getByRole('button', { name: 'Loja Norte' }));
        expect(aoEscolher).toHaveBeenCalledTimes(1);
        expect(lista().hidden).toBe(true);
        expect(document.activeElement).toBe(botao());
    });

    it('Esc fecha com o foco no botão, e clicar fora também', async () => {
        renderizar();
        await userEvent.click(botao());
        await userEvent.keyboard('{Escape}');
        expect(lista().hidden).toBe(true);
        expect(document.activeElement).toBe(botao());
        await userEvent.click(botao());
        await userEvent.click(screen.getByText('Fora do menu'));
        expect(lista().hidden).toBe(true);
    });

    it('não tem violação critical nem serious do axe, fechado e aberto', async () => {
        const { container } = renderizar();
        await conferirAcessibilidade(container);
        await userEvent.click(botao());
        await conferirAcessibilidade(container);
    });
});
