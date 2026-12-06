import type { ErrorInfo } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { conferirAcessibilidade } from './axe';
import { ErrorBoundary } from './ErrorBoundary';

function Quebra({ quebrar = true }: { quebrar?: boolean }) {
    if (quebrar) throw new Error('falhou ao desenhar');
    return <p>Conteúdo</p>;
}

describe('ErrorBoundary', () => {
    beforeEach(() => {
        // O React registra no console cada erro de renderização capturado.
        vi.spyOn(console, 'error').mockImplementation(() => undefined);
    });
    afterEach(() => vi.restoreAllMocks());

    it('sem erro, mostra o conteúdo', () => {
        render(
            <ErrorBoundary>
                <Quebra quebrar={false} />
            </ErrorBoundary>,
        );
        expect(screen.getByText('Conteúdo')).toBeTruthy();
        expect(screen.queryByRole('alert')).toBeNull();
    });

    it('com erro, mostra o ErrorCard do kit com os textos padrão e o link para o início', () => {
        render(
            <ErrorBoundary>
                <Quebra />
            </ErrorBoundary>,
        );
        const cartao = screen.getByRole('alert');
        expect(cartao.className).toBe('cm-panel cm-login__card cm-error');
        expect(screen.getByRole('heading', { level: 2 }).textContent).toBe('Algo deu errado');
        expect(screen.getByRole('link', { name: 'Voltar ao início' }).getAttribute('href')).toBe('/');
        expect(screen.queryByText('Detalhes técnicos')).toBeNull();
    });

    it('os textos e a saída vêm das props', () => {
        render(
            <ErrorBoundary titulo="Falha" texto="Recarregue." voltar={{ rotulo: 'Início', href: '/app' }}>
                <Quebra />
            </ErrorBoundary>,
        );
        expect(screen.getByRole('heading', { level: 2 }).textContent).toBe('Falha');
        expect(screen.getByText('Recarregue.')).toBeTruthy();
        expect(screen.getByRole('link', { name: 'Início' }).getAttribute('href')).toBe('/app');
    });

    it('mostrarDetalhes põe o erro e a pilha num <details>', () => {
        const { container } = render(
            <ErrorBoundary mostrarDetalhes rotuloDetalhes="Técnico">
                <Quebra />
            </ErrorBoundary>,
        );
        expect(screen.getByText('Técnico')).toBeTruthy();
        expect(container.querySelector('details.cr-erro-detalhes pre')?.textContent).toContain('falhou ao desenhar');
    });

    it('aoErrar recebe o erro e a pilha uma vez', () => {
        const aoErrar = vi.fn();
        render(
            <ErrorBoundary aoErrar={aoErrar}>
                <Quebra />
            </ErrorBoundary>,
        );
        expect(aoErrar).toHaveBeenCalledTimes(1);
        const [erro, info] = aoErrar.mock.calls[0] as [Error, ErrorInfo];
        expect(erro.message).toBe('falhou ao desenhar');
        expect(info.componentStack).toContain('Quebra');
    });

    it('fallback, em elemento ou em função, troca o cartão; a função tenta de novo', () => {
        let quebrar = true;
        function Instavel() {
            return <Quebra quebrar={quebrar} />;
        }
        render(
            <ErrorBoundary
                fallback={(erro, tentarDeNovo) => (
                    <button type="button" onClick={tentarDeNovo}>
                        {erro.message}
                    </button>
                )}
            >
                <Instavel />
            </ErrorBoundary>,
        );
        quebrar = false;
        fireEvent.click(screen.getByRole('button', { name: 'falhou ao desenhar' }));
        expect(screen.getByText('Conteúdo')).toBeTruthy();
    });

    it('fallback em elemento substitui o cartão', () => {
        render(
            <ErrorBoundary fallback={<p>Nada por aqui</p>}>
                <Quebra />
            </ErrorBoundary>,
        );
        expect(screen.getByText('Nada por aqui')).toBeTruthy();
        expect(screen.queryByRole('alert')).toBeNull();
    });

    it('mudar uma chave de redefinição tenta o conteúdo de novo', () => {
        const { rerender } = render(
            <ErrorBoundary chavesDeRedefinicao={['/a']}>
                <Quebra />
            </ErrorBoundary>,
        );
        expect(screen.getByRole('alert')).toBeTruthy();
        rerender(
            <ErrorBoundary chavesDeRedefinicao={['/b']}>
                <Quebra quebrar={false} />
            </ErrorBoundary>,
        );
        expect(screen.getByText('Conteúdo')).toBeTruthy();
    });

    it('não tem violação do axe, com o cartão e os detalhes', async () => {
        const { container } = render(
            <ErrorBoundary mostrarDetalhes>
                <Quebra />
            </ErrorBoundary>,
        );
        await conferirAcessibilidade(container);
    });
});
