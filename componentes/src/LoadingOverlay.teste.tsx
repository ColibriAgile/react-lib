import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { conferirAcessibilidade } from './axe';
import { LoadingOverlay } from './LoadingOverlay';

describe('LoadingOverlay', () => {
    it('desligado, não renderiza nada', () => {
        const { container } = render(<LoadingOverlay ativo={false} />);
        expect(container.firstChild).toBeNull();
    });

    it('ligado, mostra o véu e o indicador girando, anunciado como status, com o rótulo padrão', () => {
        const { container } = render(<LoadingOverlay ativo />);
        expect(container.querySelector('.cr-loading-overlay')?.getAttribute('aria-busy')).toBe('true');
        const status = screen.getByRole('status');
        expect(status.textContent).toBe('Carregando…');
        const icone = status.querySelector('i');
        expect(icone?.className).toBe('bi bi-arrow-repeat cm-spin');
        expect(icone?.getAttribute('aria-hidden')).toBe('true');
    });

    it('o rótulo vem da prop', () => {
        render(<LoadingOverlay ativo rotulo="Salvando…" />);
        expect(screen.getByRole('status').textContent).toBe('Salvando…');
    });

    it('não tem violação do axe', async () => {
        const { container } = render(<LoadingOverlay ativo />);
        await conferirAcessibilidade(container);
    });
});
