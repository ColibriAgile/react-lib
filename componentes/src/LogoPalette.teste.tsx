import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { conferirAcessibilidade } from './axe';
import type { PaletaDaLogo } from './esquema/paleta-da-logo';
import { LogoPalette } from './LogoPalette';

const sugerirPelaLogo = vi.hoisted(() => vi.fn());
vi.mock('./esquema/paleta-da-logo', () => ({ sugerirPelaLogo }));

const paleta = (marca: string): PaletaDaLogo => ({
    sementes: { ambiente: '#fff4f3', marca, acao: '#0057b8' },
    origem: 'logo',
});
const sugerir = () => screen.getByRole('button', { name: 'Sugerir cores pela logo' });

describe('LogoPalette', () => {
    // Com chaves: a função devolvida pelo beforeEach seria chamada como limpeza.
    beforeEach(() => {
        sugerirPelaLogo.mockReset().mockResolvedValue(paleta('#c8102e'));
    });

    it('sem logo não mostra nada; com logo já gravada, só lê quando pedem', async () => {
        const { container, rerender } = render(<LogoPalette logo={null} aoUsar={vi.fn()} />);
        expect(container.innerHTML).toBe('');
        rerender(<LogoPalette key="outra" logo="/a.webp" aoUsar={vi.fn()} />);
        expect(sugerirPelaLogo).not.toHaveBeenCalled();
        await userEvent.click(sugerir());
        expect(sugerirPelaLogo).toHaveBeenCalledExactlyOnceWith('/a.webp');
        expect(screen.getByText('#c8102e')).toBeTruthy();
        await conferirAcessibilidade(container);
    });

    it('logo nova sugere sozinha, e a removida leva a sugestão junto', async () => {
        const aoUsar = vi.fn();
        const { container, rerender } = render(<LogoPalette logo={null} aoUsar={aoUsar} />);
        rerender(<LogoPalette logo="/nova.webp" aoUsar={aoUsar} />);
        expect(await screen.findByText('#c8102e')).toBeTruthy();
        expect(aoUsar).not.toHaveBeenCalled();
        rerender(<LogoPalette logo={null} aoUsar={aoUsar} />);
        expect(container.innerHTML).toBe('');
    });

    it('usar entrega as cores e avisa; dispensar não entrega; o foco volta ao botão', async () => {
        const aoUsar = vi.fn();
        render(<LogoPalette logo="/a.webp" aoUsar={aoUsar} />);
        await userEvent.click(sugerir());
        await userEvent.click(screen.getByRole('button', { name: 'Dispensar' }));
        expect(aoUsar).not.toHaveBeenCalled();
        expect(document.activeElement).toBe(sugerir());
        await userEvent.click(sugerir());
        await userEvent.click(screen.getByRole('button', { name: 'Usar estas cores' }));
        expect(aoUsar).toHaveBeenCalledExactlyOnceWith(paleta('#c8102e').sementes);
        expect(screen.getByRole('status').textContent).toBe('Cores da logo aplicadas.');
    });

    it('a falha diz a causa e que a logo ficou', async () => {
        sugerirPelaLogo.mockRejectedValue(new Error('Não foi possível abrir a logo para ler as cores.'));
        render(<LogoPalette logo="/a.webp" aoUsar={vi.fn()} />);
        await userEvent.click(sugerir());
        expect(screen.getByRole('status').textContent).toContain('abrir a logo para ler as cores. A logo continua');
    });

    it('a leitura da logo anterior, que chega depois, não vale', async () => {
        let soltar!: (p: PaletaDaLogo) => void;
        sugerirPelaLogo.mockReturnValueOnce(new Promise((ok) => (soltar = ok)));
        const { rerender } = render(<LogoPalette logo="/velha.webp" aoUsar={vi.fn()} />);
        await userEvent.click(sugerir());
        rerender(<LogoPalette logo="/nova.webp" aoUsar={vi.fn()} />);
        expect(await screen.findByText('#c8102e')).toBeTruthy();
        await act(async () => soltar(paleta('#00ff00')));
        expect(screen.queryByText('#00ff00')).toBeNull();
    });

    it('só diz que aplicou depois da gravação; a que falha mantém a sugestão, com a causa', async () => {
        let falhar!: (e: Error) => void;
        const aoUsar = vi.fn((): Promise<void> => new Promise((_, nao) => (falhar = nao)));
        render(<LogoPalette logo="/a.webp" aoUsar={aoUsar} />);
        await userEvent.click(sugerir());
        const usar = () => screen.getByRole<HTMLButtonElement>('button', { name: 'Usar estas cores' });
        await userEvent.click(usar());
        expect(usar().disabled).toBe(true);
        expect(screen.queryByText(/aplica/)).toBeNull();
        await act(async () => falhar(new Error('Sem conexão com o servidor.')));
        expect(screen.getByText('Não foi possível aplicar as cores. Sem conexão com o servidor.')).toBeTruthy();
        expect(usar().disabled).toBe(false);
        aoUsar.mockResolvedValue(undefined);
        await userEvent.click(usar());
        expect(screen.getByRole('status').textContent).toBe('Cores da logo aplicadas.');
    });
});
