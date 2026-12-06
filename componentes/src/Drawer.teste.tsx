import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { conferirAcessibilidade } from './axe';
import { Drawer, type DrawerProps } from './Drawer';
import { IconButton } from './IconButton';

function montar(props: Partial<DrawerProps> = {}) {
    return render(
        <>
            <button type="button">Abrir</button>
            <Drawer aberto titulo="Notificações" aoFechar={() => undefined} rotuloFechar="Fechar" {...props}>
                <button type="button">Marcar lidas</button>
                <a href="/historico">Histórico</a>
            </Drawer>
        </>,
    );
}

function painel(): HTMLElement {
    return document.querySelector('.cm-drawer') as HTMLElement;
}

describe('Drawer', () => {
    it('é um diálogo modal nomeado pelo título, no body, com as classes do kit', () => {
        montar();
        const gaveta = screen.getByRole('dialog', { name: 'Notificações' });
        expect(gaveta.className).toBe('cm-drawer is-open');
        expect(gaveta.getAttribute('aria-modal')).toBe('true');
        expect(gaveta.parentElement).toBe(document.body);
        expect(gaveta.querySelector('.cm-drawer__head h2')?.textContent).toBe('Notificações');
        expect(gaveta.querySelector('.cm-drawer__body')?.textContent).toContain('Marcar lidas');
    });

    it('fechado, não tem is-open, fica aria-hidden e inerte, mas continua montado', () => {
        montar({ aberto: false });
        const gaveta = painel();
        expect(gaveta.className).toBe('cm-drawer');
        expect(gaveta.getAttribute('aria-hidden')).toBe('true');
        expect(gaveta.hasAttribute('inert')).toBe(true);
        expect(screen.queryByRole('dialog')).toBeNull();
    });

    it('aberto, o foco vai ao botão de fechar', () => {
        montar();
        expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Fechar' }));
    });

    it('o botão de fechar e o Esc chamam aoFechar', () => {
        const aoFechar = vi.fn();
        montar({ aoFechar });
        fireEvent.click(screen.getByRole('button', { name: 'Fechar' }));
        expect(aoFechar).toHaveBeenCalledTimes(1);
        fireEvent.keyDown(document, { key: 'Escape' });
        expect(aoFechar).toHaveBeenCalledTimes(2);
    });

    it('fechado, o Esc não faz nada', () => {
        const aoFechar = vi.fn();
        montar({ aberto: false, aoFechar });
        fireEvent.keyDown(document, { key: 'Escape' });
        expect(aoFechar).not.toHaveBeenCalled();
    });

    it('o Tab dá a volta dentro do painel, nos dois sentidos', () => {
        montar();
        const fechar = screen.getByRole('button', { name: 'Fechar' });
        const lidas = screen.getByRole('button', { name: 'Marcar lidas' });
        const link = screen.getByRole('link', { name: 'Histórico' });
        link.focus();
        fireEvent.keyDown(document, { key: 'Tab' });
        expect(document.activeElement).toBe(fechar);
        fireEvent.keyDown(document, { key: 'Tab', shiftKey: true });
        expect(document.activeElement).toBe(link);
        lidas.focus();
        fireEvent.keyDown(document, { key: 'Tab' });
        expect(document.activeElement).toBe(lidas);
    });

    it('ao fechar, o foco volta a quem abriu', () => {
        const { rerender } = render(
            <>
                <button type="button">Abrir</button>
                <Drawer aberto={false} titulo="T" aoFechar={() => undefined} rotuloFechar="Fechar">
                    <button type="button">Dentro</button>
                </Drawer>
            </>,
        );
        const abrir = screen.getByRole('button', { name: 'Abrir' });
        abrir.focus();
        rerender(
            <>
                <button type="button">Abrir</button>
                <Drawer aberto titulo="T" aoFechar={() => undefined} rotuloFechar="Fechar">
                    <button type="button">Dentro</button>
                </Drawer>
            </>,
        );
        expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Fechar' }));
        rerender(
            <>
                <button type="button">Abrir</button>
                <Drawer aberto={false} titulo="T" aoFechar={() => undefined} rotuloFechar="Fechar">
                    <button type="button">Dentro</button>
                </Drawer>
            </>,
        );
        expect(document.activeElement).toBe(abrir);
    });

    it('as ações do cabeçalho ficam ao lado do fechar', () => {
        montar({ acoes: <IconButton rotulo="Limpar" icone="bi-trash" /> });
        const grupo = painel().querySelector('.cm-icon-group') as HTMLElement;
        const [limpar, fechar] = Array.from(grupo.querySelectorAll('button'));
        expect(limpar?.getAttribute('aria-label')).toBe('Limpar');
        expect(fechar?.getAttribute('aria-label')).toBe('Fechar');
        expect(fechar?.className).toBe('cm-icon-btn cm-drawer__close');
    });

    it('não tem violação do axe, aberto nem fechado', async () => {
        const { rerender } = montar();
        await conferirAcessibilidade(document.body);
        rerender(
            <>
                <button type="button">Abrir</button>
                <Drawer aberto={false} titulo="Notificações" aoFechar={() => undefined} rotuloFechar="Fechar">
                    <button type="button">Marcar lidas</button>
                </Drawer>
            </>,
        );
        await conferirAcessibilidade(document.body);
    });
});
