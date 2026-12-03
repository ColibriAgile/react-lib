import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { conferirAcessibilidade } from './axe';
import { RequirementList, type Requisito } from './RequirementList';

const itens: Requisito[] = [
    { chave: 'dadosCompletos', rotulo: 'Dados completos', ok: true },
    { chave: 'catalogoComImagens', rotulo: 'Catálogo com imagens', ok: false, detalhe: '44 produtos, 41 com foto' },
    { chave: 'sistemaConectado', rotulo: 'Sistema conectado', ok: true },
];

describe('RequirementList', () => {
    it('um item por linha, na ordem de quem chama, com o estado em texto para o leitor de tela', () => {
        render(<RequirementList itens={itens} rotulo="Conferência" />);
        const linhas = screen.getAllByRole('listitem');
        expect(linhas.map((linha) => linha.textContent)).toEqual([
            'Feito: Dados completos',
            'Pendente: Catálogo com imagens44 produtos, 41 com foto',
            'Feito: Sistema conectado',
        ]);
        expect(screen.getByRole('list', { name: 'Conferência' })).toBeTruthy();
    });

    it('feito em sucesso; pendente em aviso por padrão', () => {
        const { container } = render(<RequirementList itens={itens} />);
        const [feito, pendente] = container.querySelectorAll('li');
        expect(feito?.className).toBe('cr-requisitos__item is-ok');
        expect(feito?.querySelector('.bi')?.className).toBe('bi bi-check-circle-fill');
        expect(pendente?.className).toBe('cr-requisitos__item is-aviso');
        expect(pendente?.querySelector('.bi')?.className).toBe('bi bi-exclamation-circle-fill');
        expect(pendente?.querySelector('.cr-requisitos__detalhe')?.textContent).toBe('44 produtos, 41 com foto');
    });

    it('com tomPendente neutro, o pendente é só o próximo passo', () => {
        const { container } = render(<RequirementList itens={itens} tomPendente="neutro" />);
        const pendente = container.querySelectorAll('li')[1];
        expect(pendente?.className).toBe('cr-requisitos__item is-pendente');
        expect(pendente?.querySelector('.bi')?.className).toBe('bi bi-circle');
    });

    it('o resumo conta os feitos, nos textos de outro idioma', () => {
        render(
            <RequirementList
                itens={itens}
                resumo
                textos={{ feito: 'Done:', resumo: (feitos, total) => `${feitos} of ${total} done` }}
            />,
        );
        expect(screen.getByText('2 of 3 done')).toBeTruthy();
        expect(screen.getAllByRole('listitem')[0]?.textContent).toBe('Done: Dados completos');
    });

    it('o resumo padrão no singular e no plural', () => {
        const { rerender } = render(<RequirementList itens={itens.slice(0, 1)} resumo />);
        expect(screen.getByText('1 de 1 item feito')).toBeTruthy();
        rerender(<RequirementList itens={itens} resumo />);
        expect(screen.getByText('2 de 3 itens feitos')).toBeTruthy();
    });

    it('não tem violação critical nem serious do axe', async () => {
        const { container } = render(<RequirementList itens={itens} resumo />);
        await conferirAcessibilidade(container);
    });
});
