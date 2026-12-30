import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { conferirAcessibilidade } from './axe';
import { LuckyPalette } from './LuckyPalette';

const sortearTrio = vi.hoisted(() => vi.fn());
vi.mock('./esquema/trios-da-sorte', () => ({ sortearTrio }));

const AZUL = { ambiente: '#eff6ff', marca: '#0c54a0', acao: '#bf8100' };
const VERDE = { ambiente: '#071b10', marca: '#529420', acao: '#c37bff' };
const sortear = () => screen.getByRole('button', { name: 'Estou com sorte' });
const usar = () => screen.getByRole<HTMLButtonElement>('button', { name: 'Usar estas cores' });
const anuncio = () => screen.getAllByRole('status')[0]!.textContent;

describe('LuckyPalette', () => {
    // Com chaves: a função devolvida pelo beforeEach seria chamada como limpeza.
    beforeEach(() => {
        sortearTrio.mockReset().mockReturnValueOnce({ sementes: AZUL }).mockReturnValueOnce({ sementes: VERDE });
    });

    it('só sorteia no clique; clicar de novo troca o trio e anuncia as cores novas', async () => {
        const aoUsar = vi.fn();
        const { container } = render(<LuckyPalette aoUsar={aoUsar} />);
        expect(sortearTrio).not.toHaveBeenCalled();
        await userEvent.click(sortear());
        expect(screen.getAllByRole('listitem').map((li) => li.textContent)).toEqual([
            'Fundo (60%) #eff6ff',
            'Marca (30%) #0c54a0',
            'Ação (10%) #bf8100',
        ]);
        expect(screen.getByText(/a leitura garantida. Nada muda até/)).toBeTruthy();
        await conferirAcessibilidade(container);
        const antes = anuncio();
        await userEvent.click(sortear());
        expect(screen.queryByText('#0c54a0')).toBeNull();
        expect(screen.getByText('#529420')).toBeTruthy();
        expect(anuncio()).not.toBe(antes);
        expect(anuncio()).toContain('#529420');
        expect(aoUsar).not.toHaveBeenCalled();
    });

    it('dispensar não entrega; usar entrega o trio na tela e avisa; o foco volta ao botão', async () => {
        const aoUsar = vi.fn();
        render(<LuckyPalette aoUsar={aoUsar} />);
        await userEvent.click(sortear());
        await userEvent.click(screen.getByRole('button', { name: 'Dispensar' }));
        expect(aoUsar).not.toHaveBeenCalled();
        expect(screen.queryByRole('listitem')).toBeNull();
        expect(anuncio()).toBe('');
        expect(document.activeElement).toBe(sortear());
        await userEvent.click(sortear());
        await userEvent.click(usar());
        expect(aoUsar).toHaveBeenCalledExactlyOnceWith(VERDE);
        expect(anuncio()).toBe('Cores aplicadas.');
        expect(document.activeElement).toBe(sortear());
    });

    it('espera a gravação; a que falha mantém o trio, com a causa', async () => {
        let falhar!: (e: Error) => void;
        const aoUsar = vi.fn((): Promise<void> => new Promise((_, nao) => (falhar = nao)));
        render(<LuckyPalette aoUsar={aoUsar} />);
        await userEvent.click(sortear());
        await userEvent.click(usar());
        expect(usar().disabled).toBe(true);
        await userEvent.click(sortear());
        expect(sortearTrio).toHaveBeenCalledOnce();
        await act(async () => falhar(new Error('Sem conexão com o servidor.')));
        expect(screen.getByText('Não foi possível aplicar as cores. Sem conexão com o servidor.')).toBeTruthy();
        expect(screen.getByText('#0c54a0')).toBeTruthy();
        expect(usar().disabled).toBe(false);
    });
});
