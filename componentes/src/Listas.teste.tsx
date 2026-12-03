import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { conferirAcessibilidade } from './axe';
import { CheckboxGroup, type OpcaoDoGrupo } from './CheckboxGroup';
import { Input } from './Form';
import { horaValida, normalizarHora } from './formatos';
import { TimeInput } from './MaskedInputs';
import { RepeatableRows } from './RepeatableRows';
import { SortableList } from './SortableList';

type Escopo = 'catalogo:ler' | 'catalogo:escrever' | 'pedidos:receber';

const ESCOPOS: OpcaoDoGrupo<Escopo>[] = [
    { valor: 'catalogo:ler', rotulo: 'Ler o catálogo' },
    { valor: 'catalogo:escrever', rotulo: 'Escrever no catálogo', descricao: 'Produtos, preços e disponibilidade.' },
    { valor: 'pedidos:receber', rotulo: 'Receber pedidos' },
];

function GrupoControlado({ inicial = [] as Escopo[], variante = 'lista' as 'lista' | 'alternancia', erro = '' }) {
    const [valores, setValores] = useState<Escopo[]>(inicial);
    return (
        <>
            <CheckboxGroup
                rotulo="Escopos"
                opcoes={ESCOPOS}
                valores={valores}
                aoMudar={setValores}
                variante={variante}
                dica="Só o que o sistema precisa."
                erro={erro || undefined}
            />
            <output>{valores.join(',')}</output>
        </>
    );
}

describe('CheckboxGroup', () => {
    it('é um grupo nomeado pelo rótulo, com a dica e o erro associados', () => {
        render(<GrupoControlado erro="Escolha ao menos um escopo." />);
        const grupo = screen.getByRole('group', { name: 'Escopos' });
        expect(grupo.className).toBe('cm-field is-invalid');
        expect(grupo.getAttribute('aria-describedby')?.split(' ')).toHaveLength(2);
        expect(within(grupo).getAllByRole('checkbox')).toHaveLength(3);
        expect(screen.getByText('Produtos, preços e disponibilidade.').className).toBe('cr-opcao__descricao');
    });

    it('devolve os marcados na ordem das opções', async () => {
        render(<GrupoControlado />);
        await userEvent.click(screen.getByLabelText('Receber pedidos'));
        await userEvent.click(screen.getByLabelText('Ler o catálogo'));
        expect(screen.getByRole('status').textContent).toBe('catalogo:ler,pedidos:receber');
        await userEvent.click(screen.getByLabelText('Receber pedidos'));
        expect(screen.getByRole('status').textContent).toBe('catalogo:ler');
    });

    it('alternância: o grupo do kit com caixas escondidas', async () => {
        const { container } = render(<GrupoControlado variante="alternancia" inicial={['catalogo:ler']} />);
        expect(container.querySelector('.cm-toggles')?.className).toBe(
            'cm-btn-group cm-btn-group--compact cm-toggles cr-alternancia',
        );
        const opcao = screen.getByLabelText<HTMLInputElement>('Ler o catálogo');
        expect(opcao.className).toBe('cm-toggle__input');
        expect(opcao.checked).toBe(true);
        await userEvent.click(screen.getByLabelText('Receber pedidos'));
        expect(screen.getByRole('status').textContent).toBe('catalogo:ler,pedidos:receber');
    });

    it.each(['lista', 'alternancia'] as const)('%s: sem violação critical nem serious do axe', async (variante) => {
        const { container } = render(<GrupoControlado variante={variante} erro="Escolha ao menos um." />);
        await conferirAcessibilidade(container);
    });
});

describe('TimeInput', () => {
    it.each([
        ['18', '18'],
        ['183', '18:3'],
        ['1830', '18:30'],
        ['18h30', '18:30'],
        ['18:305', '18:30'],
    ])('normalizarHora("%s") = "%s"', (texto, esperado) => {
        expect(normalizarHora(texto)).toBe(esperado);
    });

    it.each([
        ['00:00', true],
        ['23:59', true],
        ['24:00', false],
        ['18:60', false],
        ['18:3', false],
    ])('horaValida("%s") = %s', (valor, esperado) => {
        expect(horaValida(valor)).toBe(esperado);
    });

    it('põe os dois pontos ao digitar e devolve no formato do contrato', async () => {
        function Hora() {
            const [hora, setHora] = useState('');
            return <TimeInput aria-label="Início" valor={hora} aoMudar={setHora} />;
        }
        render(<Hora />);
        const campo = screen.getByLabelText<HTMLInputElement>('Início');
        await userEvent.type(campo, '1830');
        expect(campo.value).toBe('18:30');
        expect(campo.className).toBe('cm-input cm-mono cr-hora');
        expect(campo.inputMode).toBe('numeric');
    });
});

interface Faixa {
    ate: string;
}

function Faixas({ inicial = [] as Faixa[], maximo = 3, minimo = 0 }) {
    const [faixas, setFaixas] = useState<Faixa[]>(inicial);
    return (
        <>
            <RepeatableRows
                rotulo="Faixas de entrega"
                itens={faixas}
                aoMudar={setFaixas}
                novo={() => ({ ate: '' })}
                maximo={maximo}
                minimo={minimo}
                vazio="Nenhuma faixa."
                textos={{ adicionar: 'Adicionar faixa', remover: (posicao) => `Remover a faixa ${posicao}` }}
                renderizar={(faixa, { posicao, mudar }) => (
                    <Input
                        aria-label={`Até, faixa ${posicao}`}
                        value={faixa.ate}
                        onChange={(evento) => mudar({ ate: evento.target.value })}
                    />
                )}
            />
            <output>{JSON.stringify(faixas)}</output>
        </>
    );
}

describe('RepeatableRows', () => {
    it('vazia, mostra o texto do vazio e o adicionar', () => {
        render(<Faixas />);
        expect(screen.getByText('Nenhuma faixa.')).toBeTruthy();
        expect(screen.queryByRole('list')).toBeNull();
    });

    it('adicionar põe o foco no campo da linha nova; editar troca só aquela linha', async () => {
        render(<Faixas inicial={[{ ate: '3000' }]} />);
        await userEvent.click(screen.getByRole('button', { name: 'Adicionar faixa' }));
        expect(document.activeElement).toBe(screen.getByLabelText('Até, faixa 2'));
        await userEvent.keyboard('5000');
        expect(screen.getByRole('status').textContent).toBe('[{"ate":"3000"},{"ate":"5000"}]');
    });

    it('remover tira a linha certa e devolve o foco ao adicionar', async () => {
        render(<Faixas inicial={[{ ate: '1' }, { ate: '2' }, { ate: '3' }]} />);
        await userEvent.click(screen.getByRole('button', { name: 'Remover a faixa 2' }));
        expect(screen.getByRole('status').textContent).toBe('[{"ate":"1"},{"ate":"3"}]');
        expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Adicionar faixa' }));
        expect(screen.getByLabelText<HTMLInputElement>('Até, faixa 2').value).toBe('3');
    });

    it('respeita o máximo e o mínimo', () => {
        render(<Faixas inicial={[{ ate: '1' }, { ate: '2' }]} maximo={2} minimo={2} />);
        expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Adicionar faixa' }).disabled).toBe(true);
        expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Remover a faixa 1' }).disabled).toBe(true);
    });

    it('não tem violação critical nem serious do axe', async () => {
        const { container } = render(<Faixas inicial={[{ ate: '1' }]} />);
        await conferirAcessibilidade(container);
    });
});

interface Categoria {
    id: string;
    nome: string;
}

const CATEGORIAS: Categoria[] = [
    { id: 'c1', nome: 'Pizzas' },
    { id: 'c2', nome: 'Bebidas' },
    { id: 'c3', nome: 'Sobremesas' },
];

function Ordem({ aoMudar }: { aoMudar?: (itens: Categoria[]) => void }) {
    const [itens, setItens] = useState(CATEGORIAS);
    return (
        <SortableList
            rotulo="Ordem das categorias"
            itens={itens}
            chave={(categoria) => categoria.id}
            nome={(categoria) => categoria.nome}
            aoMudar={(novos) => {
                setItens(novos);
                aoMudar?.(novos);
            }}
        />
    );
}

function nomes() {
    return screen.getAllByRole('listitem').map((item) => item.querySelector('.cr-ordenavel__conteudo')?.textContent);
}

describe('SortableList', () => {
    it('subir e descer movem o item, mantêm o foco nele e anunciam a posição', async () => {
        render(<Ordem />);
        await userEvent.click(screen.getByRole('button', { name: 'Descer Pizzas' }));
        expect(nomes()).toEqual(['Bebidas', 'Pizzas', 'Sobremesas']);
        expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Descer Pizzas' }));
        expect(screen.getByRole('status').textContent).toBe('Pizzas na posição 2 de 3');
        await userEvent.click(screen.getByRole('button', { name: 'Descer Pizzas' }));
        expect(nomes()).toEqual(['Bebidas', 'Sobremesas', 'Pizzas']);
        // No fim da lista o descer fica desabilitado: o foco passa para o subir do mesmo item.
        expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Subir Pizzas' }));
    });

    it('as pontas desabilitam o subir do primeiro e o descer do último', () => {
        render(<Ordem />);
        expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Subir Pizzas' }).disabled).toBe(true);
        expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Descer Sobremesas' }).disabled).toBe(true);
    });

    it('arrastar pela alça mostra onde cai e solta na posição', () => {
        const aoMudar = vi.fn();
        render(<Ordem aoMudar={aoMudar} />);
        const [pizzas, , sobremesas] = screen.getAllByRole('listitem');
        if (!pizzas || !sobremesas) throw new Error('lista incompleta');
        expect(pizzas.draggable).toBe(false);
        fireEvent.pointerDown(pizzas.querySelector('.cm-drag-handle') as Element);
        expect(pizzas.draggable).toBe(true);
        fireEvent.dragStart(pizzas);
        expect(pizzas.className).toContain('is-dragging');
        fireEvent.dragOver(sobremesas, { clientY: 10 });
        expect(sobremesas.className).toContain('is-drop-bottom');
        fireEvent.drop(sobremesas, { clientY: 10 });
        expect(nomes()).toEqual(['Bebidas', 'Sobremesas', 'Pizzas']);
        expect(aoMudar).toHaveBeenCalledTimes(1);
        expect(screen.getAllByRole('listitem').some((item) => item.className.includes('is-'))).toBe(false);
    });

    it('a linha só arrasta pela alça', () => {
        render(<Ordem />);
        const [pizzas] = screen.getAllByRole('listitem');
        if (!pizzas) throw new Error('lista vazia');
        fireEvent.dragStart(pizzas);
        expect(pizzas.className).not.toContain('is-dragging');
    });

    it('não tem violação critical nem serious do axe', async () => {
        const { container } = render(<Ordem />);
        await conferirAcessibilidade(container);
    });
});
