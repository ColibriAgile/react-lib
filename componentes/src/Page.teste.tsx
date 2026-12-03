import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it } from 'vitest';

import { conferirAcessibilidade } from './axe';
import { Card, Cards } from './Cards';
import { Pairs, Panel, Section, Toolbar, ToolbarHint } from './Page';
import { Tag } from './Tag';

describe('Toolbar', () => {
    it('põe o conteúdo à esquerda e o fim em cm-toolbar__end', () => {
        const { container } = render(
            <Toolbar fim={<span>Fim</span>}>{<ToolbarHint>Bella Massa · Centro</ToolbarHint>}</Toolbar>,
        );
        const barra = container.firstElementChild as HTMLElement;
        expect(barra.className).toBe('cm-toolbar');
        expect(barra.querySelector('.cm-section__hint--toolbar')?.textContent).toBe('Bella Massa · Centro');
        expect(barra.querySelector('.cm-toolbar__end')?.textContent).toBe('Fim');
    });

    it('sem fim, não cria cm-toolbar__end', () => {
        const { container } = render(<Toolbar>Busca</Toolbar>);
        expect(container.querySelector('.cm-toolbar__end')).toBeNull();
    });
});

describe('Section', () => {
    it('nomeia a seção pelo título, com contagem, ferramentas e dica', () => {
        render(
            <Section
                titulo="Lojas"
                contagem={3}
                ferramentas={<Tag>Vendendo 1</Tag>}
                dica="Só as lojas aprovadas vendem."
                nivel={3}
                id="lojas"
            >
                <p>Conteúdo</p>
            </Section>,
        );
        const secao = screen.getByRole('region', { name: 'Lojas' });
        expect(secao.id).toBe('lojas');
        expect(secao.querySelector('h3.cm-section__title')?.textContent).toBe('Lojas');
        expect(secao.querySelector('.cm-section__count')?.textContent).toBe('3');
        expect(secao.querySelector('.cm-section__tools')?.textContent).toBe('Vendendo 1');
        expect(secao.querySelector('p.cm-section__hint')?.textContent).toBe('Só as lojas aprovadas vendem.');
    });

    it('mostra a contagem 0', () => {
        render(
            <Section titulo="Pedidos" contagem={0}>
                <p />
            </Section>,
        );
        expect(screen.getByRole('region', { name: 'Pedidos' }).querySelector('.cm-section__count')?.textContent).toBe(
            '0',
        );
    });
});

describe('Panel e Pairs', () => {
    it('Panel usa cm-panel; Pairs é um dl com dt e dd filhos diretos', () => {
        const { container } = render(
            <Panel className="extra">
                <Pairs
                    itens={[
                        { rotulo: 'CNPJ', valor: '12.345.678/0002-90', mono: true },
                        { rotulo: 'Telefone', valor: '(11) 3456-7890' },
                    ]}
                />
            </Panel>,
        );
        expect((container.firstElementChild as HTMLElement).className).toBe('cm-panel extra');
        const lista = container.querySelector('dl.cm-pairs') as HTMLElement;
        expect(Array.from(lista.children).map((filho) => filho.tagName)).toEqual(['DT', 'DD', 'DT', 'DD']);
        expect(lista.querySelector('dd')?.className).toBe('cm-mono');
    });
});

describe('Card', () => {
    it('com href, o cartão inteiro é um link com chevron; valor numérico sem --text', () => {
        render(
            <Cards>
                <Card
                    icone="bi-receipt"
                    titulo="Pedidos hoje"
                    valor={17}
                    unidade="pedidos"
                    meta="R$ 1.212,40"
                    href="/pedidos"
                />
            </Cards>,
        );
        const link = screen.getByRole('link', { name: /Pedidos hoje/ });
        expect(link.getAttribute('href')).toBe('/pedidos');
        expect(link.className).toBe('cm-card');
        expect(link.querySelector('.cm-card__go')).not.toBeNull();
        expect(link.querySelector('.cm-card__value')?.className).toBe('cm-card__value');
        expect(link.querySelector('.cm-card__value small')?.textContent).toBe('pedidos');
        expect(link.parentElement?.className).toBe('cm-cards');
    });

    it('sem href é um div; valor em texto usa cm-card__value--text; aceita o link do app', () => {
        function LinkDoApp({ href, className, children }: { href: string; className: string; children: ReactNode }) {
            return (
                <a href={href} className={className} data-app="sim">
                    {children}
                </a>
            );
        }
        const { container, rerender } = render(
            <Card icone="bi-shop" titulo="Loja" valor="Aberta" etiqueta={<Tag tom="sucesso">Aberta</Tag>} />,
        );
        expect(container.querySelector('div.cm-card')).not.toBeNull();
        expect(container.querySelector('.cm-card__value')?.className).toBe('cm-card__value cm-card__value--text');
        expect(container.querySelector('.cm-card__go')).toBeNull();

        rerender(<Card icone="bi-shop" titulo="Loja" valor={35} href="/loja" link={LinkDoApp} />);
        expect(screen.getByRole('link').getAttribute('data-app')).toBe('sim');
    });

    it('não tem violação critical nem serious do axe', async () => {
        const { container } = render(
            <main>
                <Toolbar fim={<Tag>Fim</Tag>}>
                    <ToolbarHint>Contexto</ToolbarHint>
                </Toolbar>
                <Cards>
                    <Card icone="bi-receipt" titulo="Pedidos hoje" valor={17} href="/pedidos" />
                </Cards>
                <Section titulo="Dados" contagem={2}>
                    <Panel>
                        <Pairs itens={[{ rotulo: 'Nome', valor: 'Bella Massa · Centro' }]} />
                    </Panel>
                </Section>
            </main>,
        );
        await conferirAcessibilidade(container);
    });
});
