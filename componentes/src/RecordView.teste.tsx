import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { conferirAcessibilidade } from './axe';
import { RecordBlock, RecordSection, RecordView } from './RecordView';

function ficha(props: Partial<Parameters<typeof RecordView>[0]> = {}) {
    return render(
        <RecordView
            midia={{ titulo: 'Logo', conteudo: <img src="/logo.png" alt="Logo da Bella Massa" /> }}
            secoes={
                <RecordSection titulo="Responsável">
                    <p>Ana Souza</p>
                </RecordSection>
            }
            {...props}
        >
            <RecordBlock
                titulo="Identificação"
                itens={[
                    { rotulo: 'Nome', valor: 'Bella Massa · Centro' },
                    { rotulo: 'CNPJ', valor: '11.222.333/0001-81', mono: true },
                ]}
            />
            <RecordBlock titulo="Motivo da devolução" largo>
                O CNPJ informado não corresponde à razão social.
            </RecordBlock>
        </RecordView>,
    );
}

describe('RecordView', () => {
    it('monta a ficha do kit num painel com recuo: dados, mídia e seções', () => {
        const { container } = ficha();
        const raiz = container.firstElementChild;
        expect(raiz?.className).toBe('cm-record cm-panel cr-ficha');
        expect(Array.from(raiz?.children ?? []).map((filho) => filho.className)).toEqual([
            'cm-record__data',
            'cm-record__media',
            'cm-record__section cm-record__wide',
        ]);
    });

    it('cada bloco é uma seção nomeada pelo título, com os pares rótulo e valor', () => {
        ficha();
        const identificacao = screen.getByRole('region', { name: 'Identificação' });
        expect(identificacao.parentElement?.className).toBe('cm-record__data');
        expect(within(identificacao).getByRole('heading', { level: 3 }).className).toBe('cm-record__title');
        expect(identificacao.querySelector('dl.cm-pairs')?.textContent).toBe(
            'NomeBella Massa · CentroCNPJ11.222.333/0001-81',
        );
        expect(identificacao.querySelector('dd.cm-mono')?.textContent).toBe('11.222.333/0001-81');
    });

    it('o bloco largo ocupa a largura toda e mostra o conteúdo dele', () => {
        ficha();
        const motivo = screen.getByRole('region', { name: 'Motivo da devolução' });
        expect(motivo.className).toBe('cm-record__wide');
        expect(motivo.textContent).toContain('O CNPJ informado não corresponde à razão social.');
    });

    it('sem painel, fica só a ficha; o nível dos títulos é configurável', () => {
        const { container } = render(
            <RecordView semPainel>
                <RecordBlock titulo="Endereço" nivel={4} itens={[{ rotulo: 'CEP', valor: '01419-001' }]} />
            </RecordView>,
        );
        expect(container.firstElementChild?.className).toBe('cm-record');
        expect(screen.getByRole('heading', { level: 4 }).textContent).toBe('Endereço');
        expect(container.querySelector('.cm-record__media')).toBeNull();
    });

    it('não tem violação critical nem serious do axe', async () => {
        const { container } = ficha();
        await conferirAcessibilidade(container);
    });
});
