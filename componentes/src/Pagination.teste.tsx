import { act, render, renderHook, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { conferirAcessibilidade } from './axe';
import { Pagination, usePaginacaoPorCursor } from './Pagination';
import { Table } from './Table';

const acoes = { aoAnterior: vi.fn(), aoProxima: vi.fn() };

describe('Pagination', () => {
    it('mostra a página e o resumo, e Anterior e Próxima num grupo de botões pequenos', async () => {
        const aoAnterior = vi.fn();
        const aoProxima = vi.fn();
        render(
            <Pagination
                pagina={2}
                temProxima
                aoAnterior={aoAnterior}
                aoProxima={aoProxima}
                resumo="50 lojas nesta página"
            />,
        );
        const nav = screen.getByRole('navigation', { name: 'Paginação' });
        expect(nav.className).toBe('cr-paginacao');
        expect(nav.querySelector('.cr-paginacao__info')?.textContent).toBe('Página 250 lojas nesta página');
        expect(nav.querySelector('.cr-paginacao__info')?.getAttribute('aria-live')).toBe('polite');
        expect(nav.querySelector('.cr-paginacao__resumo')?.textContent).toBe('50 lojas nesta página');
        const grupo = screen.getByRole('group');
        expect(grupo.className).toBe('cm-btn-group');
        const anterior = screen.getByRole('button', { name: 'Anterior' });
        expect(anterior.className).toBe('cm-btn cm-btn--sm');
        await userEvent.click(anterior);
        await userEvent.click(screen.getByRole('button', { name: 'Próxima' }));
        expect(aoAnterior).toHaveBeenCalledTimes(1);
        expect(aoProxima).toHaveBeenCalledTimes(1);
    });

    it('na primeira página, o Anterior fica desabilitado; na última, o Próxima', () => {
        const { rerender } = render(<Pagination pagina={1} temProxima {...acoes} />);
        expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Anterior' }).disabled).toBe(true);
        expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Próxima' }).disabled).toBe(false);
        rerender(<Pagination pagina={3} temProxima={false} {...acoes} />);
        expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Anterior' }).disabled).toBe(false);
        expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Próxima' }).disabled).toBe(true);
    });

    it('carregando, os dois botões ficam desabilitados e a navegação fica aria-busy', () => {
        render(<Pagination pagina={2} temProxima carregando {...acoes} />);
        expect(screen.getByRole('navigation').getAttribute('aria-busy')).toBe('true');
        expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Anterior' }).disabled).toBe(true);
        expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Próxima' }).disabled).toBe(true);
    });

    it('com uma página só, não aparece', () => {
        const { container } = render(<Pagination pagina={1} temProxima={false} {...acoes} />);
        expect(container.innerHTML).toBe('');
    });

    it('usa os textos de outro idioma', () => {
        render(
            <Pagination
                pagina={2}
                temProxima
                {...acoes}
                textos={{ navegacao: 'Pagination', anterior: 'Previous', proxima: 'Next', pagina: (n) => `Page ${n}` }}
            />,
        );
        expect(screen.getByRole('navigation', { name: 'Pagination' }).textContent).toContain('Page 2');
        expect(screen.getByRole('button', { name: 'Previous' })).toBeTruthy();
        expect(screen.getByRole('button', { name: 'Next' })).toBeTruthy();
    });

    it('no rodapé da tabela, fica na faixa cr-tabela__rodape, depois das linhas', () => {
        const { container } = render(
            <Table
                colunas={[{ chave: 'nome', titulo: 'Loja', largura: '1fr', principal: true, celula: (l: string) => l }]}
                itens={['Bella Massa']}
                chave={(l) => l}
                rodape={<Pagination pagina={1} temProxima {...acoes} />}
            />,
        );
        const rodape = container.querySelector('.cm-table > .cr-tabela__rodape');
        expect(rodape?.previousElementSibling?.className).toBe('cm-table__item');
        expect(rodape?.querySelector('.cr-paginacao')).not.toBeNull();
    });

    it('não tem violação critical nem serious do axe', async () => {
        const { container } = render(<Pagination pagina={2} temProxima resumo="50 lojas" {...acoes} />);
        await conferirAcessibilidade(container);
    });
});

describe('usePaginacaoPorCursor', () => {
    it('começa na página 1 sem cursor, avança com o proximoCursor e volta pelos já vistos', () => {
        const { result } = renderHook(() => usePaginacaoPorCursor());
        expect(result.current).toMatchObject({ cursor: null, pagina: 1 });

        act(() => result.current.avancar('c2'));
        act(() => result.current.avancar('c3'));
        expect(result.current).toMatchObject({ cursor: 'c3', pagina: 3 });

        act(() => result.current.voltar());
        expect(result.current).toMatchObject({ cursor: 'c2', pagina: 2 });

        act(() => result.current.voltar());
        act(() => result.current.voltar());
        expect(result.current).toMatchObject({ cursor: null, pagina: 1 });
    });

    it('reiniciar volta à primeira página, e as funções não mudam entre renderizações', () => {
        const { result } = renderHook(() => usePaginacaoPorCursor());
        const { avancar, voltar, reiniciar } = result.current;
        act(() => result.current.avancar('c2'));
        act(() => result.current.reiniciar());
        expect(result.current).toMatchObject({ cursor: null, pagina: 1 });
        expect(result.current.avancar).toBe(avancar);
        expect(result.current.voltar).toBe(voltar);
        expect(result.current.reiniciar).toBe(reiniciar);
    });
});
