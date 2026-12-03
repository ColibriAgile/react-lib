import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { conferirAcessibilidade } from './axe';
import { EmptyState } from './EmptyState';
import { IconButton, IconGroup } from './IconButton';
import { CellText, Table, type ColunaTabela } from './Table';
import { Tag } from './Tag';

interface Loja {
    id: string;
    nome: string;
    cidade: string;
    situacao: string;
    pedidos: number;
}

const LOJAS: Loja[] = [
    { id: 'centro', nome: 'Bella Massa · Centro', cidade: 'São Paulo', situacao: 'Aberta', pedidos: 17 },
    { id: 'jardins', nome: 'Bella Massa · Jardins', cidade: 'São Paulo', situacao: 'Aguardando aprovação', pedidos: 0 },
];

const COLUNAS: ColunaTabela<Loja>[] = [
    {
        chave: 'nome',
        titulo: 'Loja',
        largura: 'minmax(180px, 1.6fr)',
        principal: true,
        ordenavel: true,
        celula: (l) => <CellText titulo={l.nome} sub={l.cidade} />,
    },
    { chave: 'situacao', titulo: 'Situação', largura: '160px', celula: (l) => <Tag tom="sucesso">{l.situacao}</Tag> },
    {
        chave: 'pedidos',
        titulo: 'Pedidos',
        largura: '96px',
        numerica: true,
        mono: true,
        ordenavel: true,
        celula: (l) => l.pedidos,
    },
    {
        chave: 'acoes',
        titulo: 'Ações',
        largura: '64px',
        acoes: true,
        celula: (l) => (
            <IconGroup>
                <IconButton rotulo={`Abrir ${l.nome}`} icone="bi-pencil-square" />
            </IconGroup>
        ),
    },
];

describe('Table', () => {
    it('monta --cm-cols com as larguras e uma linha por item', () => {
        const { container } = render(<Table colunas={COLUNAS} itens={LOJAS} chave={(l) => l.id} />);
        const tabela = container.querySelector('.cm-table') as HTMLElement;
        expect(tabela.style.getPropertyValue('--cm-cols')).toBe('minmax(180px, 1.6fr) 160px 96px 64px');
        expect(tabela.querySelectorAll('.cm-table__item')).toHaveLength(2);
    });

    it('marca as células pelo tipo da coluna e põe o rótulo só nas colunas comuns', () => {
        const { container } = render(<Table colunas={COLUNAS} itens={LOJAS.slice(0, 1)} chave={(l) => l.id} />);
        const celulas = Array.from(container.querySelectorAll('.cm-table__row > .cm-cell')) as HTMLElement[];
        expect(celulas.map((c) => c.className)).toEqual([
            'cm-cell cm-cell--main',
            'cm-cell',
            'cm-cell cm-cell--end cm-mono',
            'cm-cell cm-cell--actions',
        ]);
        expect(celulas.map((c) => c.querySelector('.cm-cell__label')?.textContent ?? null)).toEqual([
            null,
            'Situação',
            'Pedidos',
            null,
        ]);
        expect(celulas[0]?.querySelector('.cm-cell__title')?.textContent).toBe('Bella Massa · Centro');
        expect(celulas[0]?.querySelector('.cm-cell__sub')?.textContent).toBe('São Paulo');
    });

    it('sem aoOrdenar, os cabeçalhos são texto; o numérico fica à direita', () => {
        const { container } = render(<Table colunas={COLUNAS} itens={LOJAS} chave={(l) => l.id} />);
        expect(container.querySelector('.cm-sort')).toBeNull();
        const titulos = Array.from(container.querySelectorAll('.cm-table__head > span')) as HTMLElement[];
        expect(titulos.map((t) => t.className)).toEqual(['', '', 'cm-cell--end', 'cm-cell--end']);
    });

    it('ordenável vira botão; só a coluna ativa mostra a seta da direção', async () => {
        const aoOrdenar = vi.fn();
        render(
            <Table
                colunas={COLUNAS}
                itens={LOJAS}
                chave={(l) => l.id}
                ordenacao={{ coluna: 'pedidos', direcao: 'desc' }}
                aoOrdenar={aoOrdenar}
            />,
        );
        const pedidos = screen.getByRole('button', { name: 'Pedidos' });
        expect(pedidos.className).toBe('cm-sort is-active cm-cell--end');
        expect(pedidos.getAttribute('aria-pressed')).toBe('true');
        expect(pedidos.querySelector('.bi-arrow-down')).not.toBeNull();
        const loja = screen.getByRole('button', { name: 'Loja' });
        expect(loja.getAttribute('aria-pressed')).toBe('false');
        expect(loja.querySelector('.bi-arrow-down-up')).not.toBeNull();
        await userEvent.click(loja);
        expect(aoOrdenar).toHaveBeenCalledWith('nome');
    });

    it('marca a linha escolhida e mostra o vazio quando não há itens', () => {
        const { container, rerender } = render(
            <Table colunas={COLUNAS} itens={LOJAS} chave={(l) => l.id} selecionado={(l) => l.id === 'jardins'} />,
        );
        const itens = container.querySelectorAll('.cm-table__item');
        expect(itens[1]?.className).toBe('cm-table__item is-selected');
        expect(itens[0]?.className).toBe('cm-table__item');

        rerender(
            <Table colunas={COLUNAS} itens={[]} chave={(l) => l.id} vazio={<EmptyState titulo="Nenhuma loja" />} />,
        );
        expect(screen.getByText('Nenhuma loja')).toBeTruthy();
        expect(container.querySelectorAll('.cm-table__item')).toHaveLength(0);
    });

    it('não tem violação critical nem serious do axe', async () => {
        const { container } = render(
            <Table
                colunas={COLUNAS}
                itens={LOJAS}
                chave={(l) => l.id}
                ordenacao={{ coluna: 'nome', direcao: 'asc' }}
                aoOrdenar={() => undefined}
            />,
        );
        await conferirAcessibilidade(container);
    });
});
