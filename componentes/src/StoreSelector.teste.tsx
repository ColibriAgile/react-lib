import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { conferirAcessibilidade } from './axe';
import { StoreSelector, type LojaDoSeletor, type StoreSelectorProps } from './StoreSelector';

const lojas: LojaDoSeletor[] = [
    { id: 'centro', nome: 'Bella Massa · Centro', href: '/lojas/centro', estado: { rotulo: 'Aberta', tom: 'sucesso' } },
    {
        id: 'jardins',
        nome: 'Bella Massa · Jardins',
        href: '/lojas/jardins',
        estado: { rotulo: 'Aguardando aprovação', tom: 'aviso' },
    },
    { id: 'moema', nome: 'Bella Massa · Moema', href: '/lojas/moema' },
];

function renderizar(extra: Partial<StoreSelectorProps> = {}) {
    return render(
        <div>
            <StoreSelector
                rotulo="Trocar de loja"
                titulo="Suas lojas"
                dica="Trocar de loja recarrega o portal inteiro para a loja escolhida."
                lojas={lojas}
                lojaAtiva="centro"
                {...extra}
            />
            <button type="button">Fora do seletor</button>
        </div>,
    );
}

function botao() {
    return screen.getByRole('button', { name: /^Trocar de loja: / });
}

function lista() {
    const elemento = document.querySelector<HTMLUListElement>('ul.cr-seletor__menu');
    if (!elemento) throw new Error('lista ausente');
    return elemento;
}

/** O jsdom não navega; o teste impede a navegação para não poluir o console. */
function impedirNavegacao(evento: MouseEvent) {
    evento.preventDefault();
}

beforeEach(() => document.addEventListener('click', impedirNavegacao));
afterEach(() => document.removeEventListener('click', impedirNavegacao));

describe('StoreSelector', () => {
    it('o botão mostra a loja em uso, e o nome acessível tem o rótulo e o nome', () => {
        renderizar();
        expect(botao().getAttribute('aria-label')).toBe('Trocar de loja: Bella Massa · Centro');
        expect(botao().getAttribute('title')).toBe('Trocar de loja');
        expect(botao().textContent).toBe('Bella Massa · Centro');
        expect(botao().className).toBe('cm-topbar__action cr-seletor');
        expect(botao().getAttribute('aria-expanded')).toBe('false');
        expect(botao().getAttribute('aria-controls')).toBe(lista().id);
        expect(lista().hidden).toBe(true);
    });

    it('aberta, lista as lojas com o estado, a atual marcada, o título e a dica', async () => {
        renderizar();
        await userEvent.click(botao());
        expect(botao().getAttribute('aria-expanded')).toBe('true');
        expect(lista().hidden).toBe(false);
        expect(lista().className).toBe('cm-menu cm-menu--float cr-seletor__menu');
        expect(lista().querySelector('.cm-menu__title')?.textContent).toBe('Suas lojas');
        expect(lista().querySelector('.cm-menu__hint')?.textContent).toMatch(/recarrega o portal/);

        const links = screen.getAllByRole('link');
        expect(links.map((link) => link.getAttribute('href'))).toEqual([
            '/lojas/centro',
            '/lojas/jardins',
            '/lojas/moema',
        ]);
        const atual = screen.getByRole('link', { name: /Centro/ });
        expect(atual.getAttribute('aria-current')).toBe('true');
        expect(atual.parentElement?.className).toBe('is-active');
        expect(screen.getByRole('link', { name: /Jardins/ }).getAttribute('aria-current')).toBeNull();
        expect(screen.getByRole('link', { name: /Jardins/ }).querySelector('.cm-tag')?.className).toBe(
            'cm-tag cm-tag--warning',
        );
        expect(screen.getByRole('link', { name: /Moema/ }).querySelector('.cm-tag')).toBeNull();
    });

    it('a lista abre alinhada à direita do botão, logo abaixo dele', async () => {
        renderizar();
        vi.spyOn(botao(), 'getBoundingClientRect').mockReturnValue({ bottom: 48, right: 900 } as DOMRect);
        await userEvent.click(botao());
        expect(lista().style.top).toBe('48px');
        expect(lista().style.right).toBe(`${window.innerWidth - 900}px`);
    });

    it('escolher uma loja chama aoEscolherLoja com o id', async () => {
        const aoEscolherLoja = vi.fn();
        renderizar({ aoEscolherLoja });
        await userEvent.click(botao());
        await userEvent.click(screen.getByRole('link', { name: /Jardins/ }));
        expect(aoEscolherLoja).toHaveBeenCalledWith('jardins');
    });

    it('Esc e clique fora fecham com o foco no botão', async () => {
        renderizar();
        await userEvent.click(botao());
        await userEvent.keyboard('{Escape}');
        expect(lista().hidden).toBe(true);
        expect(document.activeElement).toBe(botao());

        await userEvent.click(botao());
        fireEvent.click(document.body);
        expect(lista().hidden).toBe(true);
        expect(document.activeElement).toBe(botao());
    });

    it('o foco sair do seletor fecha a lista sem puxar o foco de volta', async () => {
        renderizar();
        await userEvent.click(botao());
        const fora = screen.getByRole('button', { name: 'Fora do seletor' });
        act(() => fora.focus());
        expect(lista().hidden).toBe(true);
        expect(document.activeElement).toBe(fora);
    });

    it('com uma loja só, mostra o nome sem botão nem lista', () => {
        render(<StoreSelector rotulo="Trocar de loja" lojas={[lojas[0]!]} lojaAtiva="centro" />);
        expect(screen.queryByRole('button')).toBeNull();
        expect(document.querySelector('ul')).toBeNull();
        const nome = screen.getByText('Bella Massa · Centro');
        expect(nome.parentElement?.className).toBe('cm-topbar__action cr-seletor cr-seletor--unica');
    });

    it('loja ativa desconhecida vale a 1ª; lista vazia não renderiza nada', () => {
        const { container, rerender } = render(
            <StoreSelector rotulo="Trocar de loja" lojas={lojas} lojaAtiva="nao-existe" />,
        );
        expect(botao().textContent).toBe('Bella Massa · Centro');
        rerender(<StoreSelector rotulo="Trocar de loja" lojas={[]} lojaAtiva="centro" />);
        expect(container.innerHTML).toBe('');
    });

    it('não tem violação critical nem serious do axe, fechado e aberto', async () => {
        const { container } = renderizar();
        await conferirAcessibilidade(container);
        await userEvent.click(botao());
        await conferirAcessibilidade(container);
    });
});
