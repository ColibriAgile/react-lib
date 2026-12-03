import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { SCRIPT_TEMA, ScriptTema } from './ScriptTema';

function simularSistema(escuro: boolean) {
    vi.stubGlobal(
        'matchMedia',
        vi.fn((consulta: string) => ({
            matches: escuro && consulta === '(prefers-color-scheme: dark)',
            media: consulta,
        })),
    );
}

function executarScript() {
    new Function(SCRIPT_TEMA)();
}

describe('SCRIPT_TEMA (TC-04)', () => {
    beforeEach(() => {
        document.documentElement.removeAttribute('data-theme');
        localStorage.clear();
    });

    afterEach(() => {
        vi.restoreAllMocks();
        vi.unstubAllGlobals();
    });

    it('usa a escolha gravada dark, mesmo com o sistema claro', () => {
        simularSistema(false);
        localStorage.setItem('cm-theme', 'dark');
        executarScript();
        expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    });

    it('usa a escolha gravada light, mesmo com o sistema escuro', () => {
        simularSistema(true);
        localStorage.setItem('cm-theme', 'light');
        executarScript();
        expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    });

    it('sem escolha gravada, usa a preferência do sistema', () => {
        simularSistema(true);
        executarScript();
        expect(document.documentElement.getAttribute('data-theme')).toBe('dark');

        simularSistema(false);
        executarScript();
        expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    });

    it('ignora um valor gravado desconhecido e usa a preferência do sistema', () => {
        simularSistema(true);
        localStorage.setItem('cm-theme', 'azul');
        executarScript();
        expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    });

    it('com o localStorage lançando erro, cai na preferência do sistema', () => {
        simularSistema(true);
        vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
            throw new Error('armazenamento bloqueado');
        });
        executarScript();
        expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    });

    it('ScriptTema renderiza um <script> em linha com o texto constante', () => {
        const html = renderToStaticMarkup(<ScriptTema />);
        expect(html).toBe(`<script>${SCRIPT_TEMA}</script>`);
    });
});
