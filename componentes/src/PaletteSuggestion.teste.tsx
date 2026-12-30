import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { conferirAcessibilidade } from './axe';
import type { PaletaDaLogo } from './esquema/paleta-da-logo';
import { PaletteSuggestion } from './PaletteSuggestion';

const paleta: PaletaDaLogo = {
    sementes: { ambiente: '#fff4f3', marca: '#c8102e', acao: '#0057b8' },
    origem: 'logo',
};

function montar(props: Partial<Parameters<typeof PaletteSuggestion>[0]> = {}) {
    const aoUsar = vi.fn(),
        aoDispensar = vi.fn();
    const r = render(<PaletteSuggestion paleta={paleta} aoUsar={aoUsar} aoDispensar={aoDispensar} {...props} />);
    return { aoUsar, aoDispensar, ...r };
}

describe('PaletteSuggestion', () => {
    it('mostra as três cores com nome e código, na ordem 60, 30 e 10, e passa no axe', async () => {
        const { container } = montar();
        expect(screen.getAllByRole('listitem').map((li) => li.textContent)).toEqual([
            'Fundo (60%) #fff4f3',
            'Marca (30%) #c8102e',
            'Ação (10%) #0057b8',
        ]);
        await conferirAcessibilidade(container);
    });

    it('usar entrega as três cores; dispensar só avisa', async () => {
        const usuario = userEvent.setup();
        const { aoUsar, aoDispensar } = montar();
        await usuario.click(screen.getByRole('button', { name: 'Dispensar' }));
        expect(aoDispensar).toHaveBeenCalledOnce();
        expect(aoUsar).not.toHaveBeenCalled();
        await usuario.click(screen.getByRole('button', { name: 'Usar estas cores' }));
        expect(aoUsar).toHaveBeenCalledExactlyOnceWith(paleta.sementes);
    });

    it('diz quando a logo não tem cor, e trava os botões enquanto grava', () => {
        montar({ paleta: { ...paleta, origem: 'sem-cor' }, ocupado: true });
        expect(screen.getByRole('status').textContent).toContain('A logo não tem cores');
        screen.getAllByRole<HTMLButtonElement>('button').forEach((b) => expect(b.disabled).toBe(true));
    });
});
