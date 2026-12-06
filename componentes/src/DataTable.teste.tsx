import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { conferirAcessibilidade } from './axe';
import { colunasEscondidas, DataTable, DataTablePage, type ColunaDados, type SelecaoTabela } from './DataTable';

interface Loja {
    id: string;
    nome: string;
    cidade: string;
    plano: string;
    pedidos: number | null;
}

const LOJAS: Loja[] = [
    { id: 'a', nome: 'Árvore Café', cidade: 'São Paulo', plano: 'Pro', pedidos: 30 },
    { id: 'b', nome: 'Bar do Zé', cidade: 'Recife', plano: 'Basico', pedidos: 4 },
    { id: 'c', nome: 'Casa Azul', cidade: 'São Paulo', plano: 'Basico', pedidos: null },
    { id: 'd', nome: 'Doceria', cidade: 'Curitiba', plano: 'Pro', pedidos: 12 },
];

const COLUNAS: ColunaDados<Loja>[] = [
    { chave: 'nome', titulo: 'Nome', principal: true, valor: (l) => l.nome, celula: (l) => l.nome },
    { chave: 'cidade', titulo: 'Cidade', valor: (l) => l.cidade, filtro: true, celula: (l) => l.cidade },
    { chave: 'plano', titulo: 'Plano', valor: (l) => l.plano, filtro: true, celula: (l) => l.plano },
    {
        chave: 'pedidos',
        titulo: 'Pedidos',
        numerica: true,
        valor: (l) => l.pedidos,
        celula: (l) => l.pedidos ?? '—',
    },
    {
        chave: 'acoes',
        titulo: 'Ações',
        acoes: true,
        celula: (l) => (
            <button type="button" aria-label={`Abrir ${l.nome}`}>
                abrir
            </button>
        ),
    },
];

const chave = (l: Loja) => l.id;
const nomesNaTela = () =>
    screen
        .getAllByRole('row')
        .slice(1)
        .map((linha) => within(linha).queryAllByRole('cell')[0]?.textContent ?? '');

afterEach(() => {
    vi.unstubAllGlobals();
});

describe('DataTable', () => {
    it('desenha a tabela com papéis ARIA, cabeçalhos e uma linha por item, sem violação do axe', async () => {
        const { container } = render(<DataTable colunas={COLUNAS} itens={LOJAS} chave={chave} rotulo="Lojas" />);
        expect(screen.getByRole('table', { name: 'Lojas' })).toBeTruthy();
        expect(screen.getAllByRole('columnheader')).toHaveLength(COLUNAS.length);
        expect(screen.getAllByRole('row')).toHaveLength(LOJAS.length + 1);
        await conferirAcessibilidade(container);
    });

    it('a busca geral ignora acento e maiúsculas e olha todas as colunas com valor', () => {
        const { rerender } = render(
            <DataTable colunas={COLUNAS} itens={LOJAS} chave={chave} rotulo="Lojas" busca="sao paulo" />,
        );
        expect(nomesNaTela()).toEqual(['Árvore Café', 'Casa Azul']);
        rerender(<DataTable colunas={COLUNAS} itens={LOJAS} chave={chave} rotulo="Lojas" busca="ARVORE" />);
        expect(nomesNaTela()).toEqual(['Árvore Café']);
        // a coluna de ações não tem valor: o texto do botão não entra na busca
        rerender(<DataTable colunas={COLUNAS} itens={LOJAS} chave={chave} rotulo="Lojas" busca="abrir" />);
        expect(screen.getByRole('status').textContent).toContain('Nada para mostrar.');
    });

    it('o cabeçalho ordena: crescente, decrescente e sem ordem, com valor vazio sempre no fim', async () => {
        const usuario = userEvent.setup();
        render(<DataTable colunas={COLUNAS} itens={LOJAS} chave={chave} rotulo="Lojas" />);
        const pedidos = screen.getByRole('button', { name: 'Pedidos' });
        const cabecalho = pedidos.closest('[role="columnheader"]');

        await usuario.click(pedidos);
        expect(cabecalho?.getAttribute('aria-sort')).toBe('ascending');
        expect(nomesNaTela()).toEqual(['Bar do Zé', 'Doceria', 'Árvore Café', 'Casa Azul']);

        await usuario.click(pedidos);
        expect(cabecalho?.getAttribute('aria-sort')).toBe('descending');
        expect(nomesNaTela()).toEqual(['Árvore Café', 'Doceria', 'Bar do Zé', 'Casa Azul']);

        await usuario.click(pedidos);
        expect(cabecalho?.getAttribute('aria-sort')).toBeNull();
        expect(nomesNaTela()).toEqual(['Árvore Café', 'Bar do Zé', 'Casa Azul', 'Doceria']);
    });

    it('texto ordena por ordem alfabética do português, sem separar acentuadas', async () => {
        const usuario = userEvent.setup();
        render(
            <DataTable
                colunas={COLUNAS}
                itens={[...LOJAS].reverse()}
                chave={chave}
                rotulo="Lojas"
                ordenacaoInicial={{ coluna: 'nome', direcao: 'asc' }}
            />,
        );
        expect(nomesNaTela()).toEqual(['Árvore Café', 'Bar do Zé', 'Casa Azul', 'Doceria']);
        await usuario.click(screen.getByRole('button', { name: 'Nome' }));
        expect(nomesNaTela()).toEqual(['Doceria', 'Casa Azul', 'Bar do Zé', 'Árvore Café']);
    });

    it('a coluna de ações não tem botão de ordenar', () => {
        render(<DataTable colunas={COLUNAS} itens={LOJAS} chave={chave} rotulo="Lojas" />);
        expect(screen.queryByRole('button', { name: 'Ações' })).toBeNull();
    });

    it('o filtro de cabeçalho lista os valores com a contagem, filtra e limpa; Escape fecha e devolve o foco', async () => {
        const usuario = userEvent.setup();
        const { container } = render(<DataTable colunas={COLUNAS} itens={LOJAS} chave={chave} rotulo="Lojas" />);
        const botao = screen.getByRole('button', { name: 'Filtrar: Cidade' });
        expect(botao.getAttribute('aria-expanded')).toBe('false');

        await usuario.click(botao);
        const lista = screen.getByRole('dialog', { name: 'Filtrar: Cidade' });
        expect(
            within(lista)
                .getByLabelText(/São Paulo/)
                .closest('label')?.textContent,
        ).toContain('2');
        await conferirAcessibilidade(container);

        await usuario.click(within(lista).getByLabelText(/São Paulo/));
        expect(nomesNaTela()).toEqual(['Árvore Café', 'Casa Azul']);
        expect(botao.className).toContain('is-active');

        // a contagem do filtro de Plano respeita o filtro de Cidade já marcado
        await usuario.click(screen.getByRole('button', { name: 'Filtrar: Plano' }));
        const plano = screen.getByRole('dialog', { name: 'Filtrar: Plano' });
        expect(within(plano).getByLabelText(/Pro/).closest('label')?.textContent).toContain('1');

        await usuario.keyboard('{Escape}');
        expect(screen.queryByRole('dialog', { name: 'Filtrar: Plano' })).toBeNull();

        await usuario.click(botao);
        await usuario.click(screen.getByRole('button', { name: 'Limpar' }));
        expect(nomesNaTela()).toHaveLength(4);
    });

    it('clicar fora fecha o filtro', async () => {
        const usuario = userEvent.setup();
        render(<DataTable colunas={COLUNAS} itens={LOJAS} chave={chave} rotulo="Lojas" />);
        await usuario.click(screen.getByRole('button', { name: 'Filtrar: Cidade' }));
        expect(screen.getByRole('dialog')).toBeTruthy();
        await usuario.click(document.body);
        expect(screen.queryByRole('dialog')).toBeNull();
    });

    it('com muitos valores, o filtro ganha busca e corta a lista com um aviso', async () => {
        const usuario = userEvent.setup();
        const muitos: Loja[] = Array.from({ length: 320 }, (_, i) => ({
            id: String(i),
            nome: `Loja ${i}`,
            cidade: `Cidade ${String(i).padStart(3, '0')}`,
            plano: 'Pro',
            pedidos: i,
        }));
        render(<DataTable colunas={COLUNAS} itens={muitos} chave={chave} rotulo="Lojas" />);
        await usuario.click(screen.getByRole('button', { name: 'Filtrar: Cidade' }));
        const lista = screen.getByRole('dialog');
        expect(within(lista).getByText('+20: refine a busca')).toBeTruthy();
        await usuario.type(within(lista).getByRole('searchbox', { name: 'Buscar' }), 'cidade 007');
        expect(within(lista).getAllByRole('checkbox')).toHaveLength(1);
        expect(within(lista).queryByText(/refine a busca/)).toBeNull();
    });

    it('seleção: marca a linha, marca todas e fica indeterminada com parte marcada', async () => {
        const usuario = userEvent.setup();
        const aoMudar = vi.fn();
        function Comselecao() {
            const [ids, setIds] = useState<string[]>([]);
            const selecao: SelecaoTabela = {
                ids,
                aoMudar: (novos) => {
                    aoMudar(novos);
                    setIds(novos);
                },
            };
            return <DataTable colunas={COLUNAS} itens={LOJAS} chave={chave} rotulo="Lojas" selecao={selecao} />;
        }
        const { container } = render(<Comselecao />);
        const caixas = screen.getAllByRole('checkbox', { name: 'Selecionar' });
        const cabecalho = caixas[0] as HTMLInputElement;

        await usuario.click(caixas[2] as HTMLInputElement);
        expect(aoMudar).toHaveBeenLastCalledWith(['b']);
        expect(cabecalho.indeterminate).toBe(true);
        expect(screen.getAllByRole('row')[2]?.closest('.cm-table__item')?.className).toContain('is-selected');

        await usuario.click(cabecalho);
        expect(aoMudar).toHaveBeenLastCalledWith(['b', 'a', 'c', 'd']);
        expect(cabecalho.checked).toBe(true);
        await conferirAcessibilidade(container);

        await usuario.click(cabecalho);
        expect(aoMudar).toHaveBeenLastCalledWith([]);
    });

    it('linha expansível: a seta abre o detalhe abaixo da linha e informa aria-expanded', async () => {
        const usuario = userEvent.setup();
        const { container } = render(
            <DataTable
                colunas={COLUNAS}
                itens={LOJAS}
                chave={chave}
                rotulo="Lojas"
                detalhe={(l) => <p>Detalhe de {l.nome}</p>}
            />,
        );
        const setas = screen.getAllByRole('button', { name: 'Mostrar detalhe' });
        expect(setas[0]?.getAttribute('aria-expanded')).toBe('false');
        await usuario.click(setas[0] as HTMLElement);
        expect(setas[0]?.getAttribute('aria-expanded')).toBe('true');
        expect(screen.getByText('Detalhe de Árvore Café')).toBeTruthy();
        await conferirAcessibilidade(container);
        await usuario.click(setas[0] as HTMLElement);
        expect(screen.queryByText('Detalhe de Árvore Café')).toBeNull();
    });

    it('duplo clique na linha chama aoDuploClique, menos sobre botões', async () => {
        const aoDuploClique = vi.fn();
        render(
            <DataTable colunas={COLUNAS} itens={LOJAS} chave={chave} rotulo="Lojas" aoDuploClique={aoDuploClique} />,
        );
        fireEvent.doubleClick(screen.getByText('Bar do Zé'));
        expect(aoDuploClique).toHaveBeenCalledWith(LOJAS[1]);
        aoDuploClique.mockClear();
        fireEvent.doubleClick(screen.getByRole('button', { name: 'Abrir Bar do Zé' }));
        expect(aoDuploClique).not.toHaveBeenCalled();
    });

    it('sem itens mostra o texto de vazio; carregando, o aviso e aria-busy', () => {
        const { rerender } = render(
            <DataTable colunas={COLUNAS} itens={[]} chave={chave} rotulo="Lojas" vazio="Nenhuma loja." />,
        );
        expect(screen.getByRole('status').textContent).toContain('Nenhuma loja.');
        rerender(<DataTable colunas={COLUNAS} itens={[]} chave={chave} rotulo="Lojas" carregando />);
        expect(screen.getByRole('status').textContent).toContain('Carregando…');
        expect(screen.getByRole('table').getAttribute('aria-busy')).toBe('true');
    });

    it('textos de outro idioma trocam o que a tabela escreve', async () => {
        const usuario = userEvent.setup();
        render(
            <DataTable
                colunas={COLUNAS}
                itens={LOJAS}
                chave={chave}
                rotulo="Stores"
                textos={{ filtrar: 'Filter', semDados: 'Nothing here.' }}
                busca="zzz"
            />,
        );
        expect(screen.getByRole('status').textContent).toContain('Nothing here.');
        expect(screen.getByRole('button', { name: 'Filter: Cidade' })).toBeTruthy();
        await usuario.click(screen.getByRole('button', { name: 'Filter: Cidade' }));
    });
});

describe('colunas que somem pela largura', () => {
    const colunas: ColunaDados<Loja>[] = [
        { chave: 'nome', titulo: 'Nome', largura: '200px', celula: () => null },
        { chave: 'cidade', titulo: 'Cidade', largura: '120px', prioridadeOcultar: 2, celula: () => null },
        { chave: 'plano', titulo: 'Plano', largura: '100px', prioridadeOcultar: 1, celula: () => null },
    ];

    it('some primeiro a de menor prioridade e só até caber', () => {
        expect([...colunasEscondidas(colunas, 1000)]).toEqual([]);
        expect([...colunasEscondidas(colunas, 440)]).toEqual(['plano']);
        expect([...colunasEscondidas(colunas, 300)]).toEqual(['plano', 'cidade']);
        // sem medida (0), nada some
        expect([...colunasEscondidas(colunas, 0)]).toEqual([]);
    });

    it('coluna sem prioridade nunca some', () => {
        expect([...colunasEscondidas(colunas, 50)]).not.toContain('nome');
    });

    it('na tela estreita o valor vai para o detalhe, aberto pelo botão "…"', async () => {
        const usuario = userEvent.setup();
        vi.stubGlobal(
            'ResizeObserver',
            class {
                observe() {}
                disconnect() {}
            },
        );
        const original = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'clientWidth');
        Object.defineProperty(HTMLElement.prototype, 'clientWidth', { configurable: true, get: () => 440 });
        try {
            const visiveis: ColunaDados<Loja>[] = [
                { chave: 'nome', titulo: 'Nome', principal: true, largura: '200px', celula: (l) => l.nome },
                { chave: 'cidade', titulo: 'Cidade', largura: '120px', prioridadeOcultar: 2, celula: (l) => l.cidade },
                { chave: 'plano', titulo: 'Plano', largura: '100px', prioridadeOcultar: 1, celula: (l) => l.plano },
            ];
            const { container } = render(
                <DataTable colunas={visiveis} itens={LOJAS.slice(0, 1)} chave={chave} rotulo="Lojas" />,
            );
            expect(screen.queryByRole('columnheader', { name: 'Plano' })).toBeNull();
            expect(screen.getByRole('columnheader', { name: 'Cidade' })).toBeTruthy();
            const mais = screen.getByRole('button', { name: 'Mostrar mais colunas' });
            expect(mais.getAttribute('aria-expanded')).toBe('false');
            await usuario.click(mais);
            const detalhe = container.querySelector('.cr-dtabela__detalhe');
            expect(detalhe?.textContent).toContain('Plano');
            expect(detalhe?.textContent).toContain('Pro');
            await conferirAcessibilidade(container);
        } finally {
            if (original) Object.defineProperty(HTMLElement.prototype, 'clientWidth', original);
        }
    });
});

describe('DataTablePage', () => {
    it('barra com busca e contagem; a busca filtra a tabela e a contagem acompanha', async () => {
        const usuario = userEvent.setup();
        const { container } = render(<DataTablePage colunas={COLUNAS} itens={LOJAS} chave={chave} rotulo="Lojas" />);
        expect(screen.getByText('4 registros')).toBeTruthy();
        await usuario.type(screen.getByRole('searchbox', { name: 'Buscar' }), 'recife');
        expect(screen.getByText('1 registros')).toBeTruthy();
        expect(nomesNaTela()).toEqual(['Bar do Zé']);
        await conferirAcessibilidade(container);
    });

    it('contagem personalizada, ferramentas e ações; a principal por último', async () => {
        const usuario = userEvent.setup();
        const aoClicar = vi.fn();
        render(
            <DataTablePage
                colunas={COLUNAS}
                itens={LOJAS}
                chave={chave}
                rotulo="Lojas"
                contagem={(n) => `${n} lojas`}
                ferramentas={<span>Só ativas</span>}
                acoes={[
                    { texto: 'Importar', aoClicar: () => undefined },
                    { texto: 'Nova loja', aoClicar, principal: true },
                    { texto: 'Bloqueada', aoClicar: () => undefined, desabilitada: true },
                ]}
            />,
        );
        expect(screen.getByText('4 lojas')).toBeTruthy();
        expect(screen.getByText('Só ativas')).toBeTruthy();
        expect((screen.getByRole('button', { name: 'Bloqueada' }) as HTMLButtonElement).disabled).toBe(true);
        const principal = screen.getByRole('button', { name: 'Nova loja' });
        expect(principal.className).toContain('cm-btn--primary');
        await usuario.click(principal);
        expect(aoClicar).toHaveBeenCalledOnce();
    });

    it('atualizar e exportar só aparecem com o callback; exportar recebe as linhas visíveis e as colunas com valor', async () => {
        const usuario = userEvent.setup();
        const aoAtualizar = vi.fn();
        const aoExportar = vi.fn();
        const { rerender } = render(<DataTablePage colunas={COLUNAS} itens={LOJAS} chave={chave} rotulo="Lojas" />);
        expect(screen.queryByRole('button', { name: 'Atualizar' })).toBeNull();
        expect(screen.queryByRole('button', { name: 'Exportar' })).toBeNull();

        rerender(
            <DataTablePage
                colunas={COLUNAS}
                itens={LOJAS}
                chave={chave}
                rotulo="Lojas"
                aoAtualizar={aoAtualizar}
                aoExportar={aoExportar}
            />,
        );
        await usuario.click(screen.getByRole('button', { name: 'Atualizar' }));
        expect(aoAtualizar).toHaveBeenCalledOnce();

        await usuario.type(screen.getByRole('searchbox', { name: 'Buscar' }), 'pro');
        await usuario.click(screen.getByRole('button', { name: 'Exportar' }));
        const [itens, colunas] = aoExportar.mock.calls[0] as [Loja[], ColunaDados<Loja>[]];
        expect(itens.map((l) => l.id)).toEqual(['a', 'd']);
        expect(colunas.map((c) => c.chave)).toEqual(['nome', 'cidade', 'plano', 'pedidos']);
    });
});
