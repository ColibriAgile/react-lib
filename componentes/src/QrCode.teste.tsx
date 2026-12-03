import { render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { conferirAcessibilidade } from './axe';
import { QrCode } from './QrCode';

function caminhoDesenhado(valor: string) {
    const { container, unmount } = render(<QrCode valor={valor} rotulo="Código" />);
    const d = container.querySelector('path')?.getAttribute('d');
    unmount();
    return d;
}

describe('QrCode', () => {
    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it('desenha o código como imagem com o rótulo', async () => {
        const { container } = render(<QrCode valor="https://colibri.com.br" rotulo="Abrir o cardápio" />);
        const svg = container.querySelector('svg');
        expect(svg?.getAttribute('role')).toBe('img');
        expect(svg?.getAttribute('aria-label')).toBe('Abrir o cardápio');
        expect(container.querySelector('path')?.getAttribute('d')).toBeTruthy();
        await conferirAcessibilidade(container);
    });

    it('sem TextEncoder (jsdom do Create React App), desenha o mesmo código, com acento e símbolo', () => {
        const valor = 'Pão de queijo ✓ https://colibri.com.br/?a=1&b=2';
        const comEncoder = caminhoDesenhado(valor);
        vi.stubGlobal('TextEncoder', undefined);
        expect(caminhoDesenhado(valor)).toBe(comEncoder);
    });
});
