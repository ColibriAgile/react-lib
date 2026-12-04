import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { conferirAcessibilidade } from './axe';
import { EmptyState, Loading } from './EmptyState';
import { Alert, Notice } from './Notice';
import { Tag, TagFilter, Tags } from './Tag';

describe('Tag', () => {
    it.each([
        ['padrao', 'cm-tag'],
        ['sucesso', 'cm-tag cm-tag--success'],
        ['aviso', 'cm-tag cm-tag--warning'],
        ['perigo', 'cm-tag cm-tag--danger'],
        ['apagada', 'cm-tag cm-tag--muted'],
        ['desligada', 'cm-tag cm-tag--off'],
        ['alarme', 'cm-tag cm-tag--solid'],
        ['entrega', 'cm-tag cm-tag--entrega'],
        ['retirada', 'cm-tag cm-tag--retirada'],
    ] as const)('o tom %s emite "%s"', (tom, classe) => {
        render(<Tag tom={tom}>Texto</Tag>);
        expect(screen.getByText('Texto').className).toBe(classe);
    });

    it('mostra o ícone escondido do leitor de tela e aceita mono', () => {
        render(
            <Tags>
                <Tag icone="bi-check-circle-fill" mono>
                    11:00–15:00
                </Tag>
            </Tags>,
        );
        const etiqueta = screen.getByText('11:00–15:00');
        expect(etiqueta.className).toBe('cm-tag cm-mono');
        expect(etiqueta.querySelector('i.bi-check-circle-fill')?.getAttribute('aria-hidden')).toBe('true');
        expect(etiqueta.parentElement?.className).toBe('cm-tags');
    });

    it('com titulo, leva o detalhe no title; sem ele, não emite o atributo', () => {
        const { rerender } = render(
            <Tag tom="apagada" titulo="Arroz, Feijão, Farofa">
                +3
            </Tag>,
        );
        expect(screen.getByText('+3').getAttribute('title')).toBe('Arroz, Feijão, Farofa');
        rerender(<Tag tom="apagada">+3</Tag>);
        expect(screen.getByText('+3').hasAttribute('title')).toBe(false);
    });
});

describe('TagFilter', () => {
    it('é um botão com aria-pressed; ativo, mostra o ícone de limpar', async () => {
        const aoClicar = vi.fn();
        const { rerender } = render(
            <TagFilter tom="aviso" onClick={aoClicar}>
                Aguardando 3
            </TagFilter>,
        );
        const filtro = screen.getByRole('button', { name: 'Aguardando 3' });
        expect(filtro.className).toBe('cm-tag cm-tag--warning cm-tag-filter');
        expect(filtro.getAttribute('aria-pressed')).toBe('false');
        expect(filtro.querySelector('.bi-x-lg')).toBeNull();
        await userEvent.click(filtro);
        expect(aoClicar).toHaveBeenCalledOnce();

        rerender(
            <TagFilter tom="aviso" ativo onClick={aoClicar}>
                Aguardando 3
            </TagFilter>,
        );
        expect(filtro.className).toBe('cm-tag cm-tag--warning cm-tag-filter is-active');
        expect(filtro.getAttribute('aria-pressed')).toBe('true');
        expect(filtro.querySelector('.bi-x-lg')).not.toBeNull();
    });
});

describe('Notice e Alert', () => {
    it('Notice usa role status, o tom e o ícone padrão do tom', () => {
        render(
            <Notice tom="sucesso" bloco>
                Aberta agora
            </Notice>,
        );
        const faixa = screen.getByRole('status');
        expect(faixa.className).toBe('cm-notice cm-notice--success cm-notice--block');
        expect(faixa.querySelector('i.bi-check-circle-fill')).not.toBeNull();
        expect(faixa.textContent).toBe('Aberta agora');
    });

    it('Notice urgente usa role alert', () => {
        render(
            <Notice tom="perigo" urgente>
                E-mail ou senha incorretos.
            </Notice>,
        );
        expect(screen.queryByRole('status')).toBeNull();
        expect(screen.getByRole('alert').className).toBe('cm-notice cm-notice--danger');
    });

    it('Alert usa role alert, com o título em negrito e a causa', () => {
        render(<Alert titulo="Não foi possível salvar">A loja está suspensa. Fale com a Colibri.</Alert>);
        const alerta = screen.getByRole('alert');
        expect(alerta.className).toBe('cm-alert');
        expect(alerta.querySelector('strong')?.textContent).toBe('Não foi possível salvar');
    });
});

describe('EmptyState e Loading', () => {
    it('EmptyState mostra o título e a frase, com o tom', () => {
        render(<EmptyState titulo="Nenhuma loja" texto="Cadastre a primeira loja." tom="sucesso" />);
        const vazio = screen.getByText('Nenhuma loja').closest('.cm-empty');
        expect(vazio?.className).toBe('cm-empty cm-empty--success');
        expect(screen.getByText('Cadastre a primeira loja.')).toBeTruthy();
    });

    it('Loading anuncia o carregamento com o ícone girando', () => {
        render(<Loading rotulo="Carregando as lojas" />);
        const status = screen.getByRole('status');
        expect(status.querySelector('i.bi-arrow-repeat.cm-spin')).not.toBeNull();
        expect(status.textContent).toBe('Carregando as lojas');
    });

    it('não tem violação critical nem serious do axe', async () => {
        const { container } = render(
            <div>
                <Tag tom="sucesso">Aberta</Tag>
                <TagFilter ativo>Vendendo 1</TagFilter>
                <Notice tom="aviso">4 alterações não publicadas</Notice>
                <Alert titulo="Erro">Tente de novo.</Alert>
                <EmptyState titulo="Nenhum pedido hoje" />
            </div>,
        );
        await conferirAcessibilidade(container);
    });
});
