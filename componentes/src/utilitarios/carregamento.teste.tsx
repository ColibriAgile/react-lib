import { act, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { criarRastreador, LoadingProvider, useLoading } from './carregamento';

function Painel() {
    const { carregando, definirCarregando } = useLoading();
    return (
        <>
            <p data-testid="estado">{carregando ? 'carregando' : 'parado'}</p>
            <button type="button" onClick={() => definirCarregando(!carregando)}>
                alternar
            </button>
        </>
    );
}

describe('criarRastreador', () => {
    it('conta as promessas e avisa só na passagem entre parado e em andamento', async () => {
        const rastreador = criarRastreador();
        const ouvinte = vi.fn();
        rastreador.assinar(ouvinte);
        let a: () => void = () => {};
        let b: () => void = () => {};

        const pa = rastreador.rastrear(new Promise<void>((r) => (a = r)));
        const pb = rastreador.rastrear(new Promise<void>((r) => (b = r)));
        expect(rastreador.emAndamento()).toBe(true);
        expect(ouvinte).toHaveBeenCalledTimes(1);

        a();
        await pa;
        expect(rastreador.emAndamento()).toBe(true);
        b();
        await pb;
        await Promise.resolve();
        expect(rastreador.emAndamento()).toBe(false);
        expect(ouvinte).toHaveBeenCalledTimes(2);
    });

    it('termina também quando a promessa rejeita, sem engolir o erro', async () => {
        const rastreador = criarRastreador();
        const promessa = rastreador.rastrear(Promise.reject(new Error('x')));
        await expect(promessa).rejects.toThrow('x');
        await Promise.resolve();
        expect(rastreador.emAndamento()).toBe(false);
    });

    it('quem cancela a assinatura não é mais avisado', () => {
        const rastreador = criarRastreador();
        const ouvinte = vi.fn();
        const cancelar = rastreador.assinar(ouvinte);
        cancelar();
        void rastreador.rastrear(new Promise<void>(() => {}));
        expect(ouvinte).not.toHaveBeenCalled();
    });
});

describe('LoadingProvider', () => {
    it('sem provedor, useLoading devolve parado', () => {
        render(<Painel />);
        expect(screen.getByTestId('estado').textContent).toBe('parado');
    });

    it('acompanha o rastreador', async () => {
        const rastreador = criarRastreador();
        render(
            <LoadingProvider rastreador={rastreador}>
                <Painel />
            </LoadingProvider>,
        );
        expect(screen.getByTestId('estado').textContent).toBe('parado');

        let terminar: () => void = () => {};
        let promessa: Promise<void> = Promise.resolve();
        act(() => {
            promessa = rastreador.rastrear(new Promise<void>((r) => (terminar = r)));
        });
        expect(screen.getByTestId('estado').textContent).toBe('carregando');

        await act(async () => {
            terminar();
            await promessa;
        });
        expect(screen.getByTestId('estado').textContent).toBe('parado');
    });

    it('definirCarregando liga e desliga à mão', () => {
        render(
            <LoadingProvider rastreador={criarRastreador()}>
                <Painel />
            </LoadingProvider>,
        );
        act(() => screen.getByRole('button', { name: 'alternar' }).click());
        expect(screen.getByTestId('estado').textContent).toBe('carregando');
        act(() => screen.getByRole('button', { name: 'alternar' }).click());
        expect(screen.getByTestId('estado').textContent).toBe('parado');
    });
});
