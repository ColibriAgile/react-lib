/// <reference types="vite/client" />
import {
    aplicarEsquema,
    contraste,
    derivarEsquema,
    derivarVidro,
    ESQUEMA_VERSAO,
    respiroDe,
    tintaSobre,
    veuSobre,
    type ModoEsquema,
} from './colibri-esquema';
import fonte from './colibri-esquema.ts?raw';
import grade from './esquema-referencia.json';

interface Caso {
    s: [string, string, string | null];
    f: ModoEsquema | null;
    m: ModoEsquema;
    t: string;
    a: string;
}
interface Referencia {
    versao: string;
    sha256: string;
    tokens: string[];
    casos: Caso[];
}

const referencia = grade as unknown as Referencia;

describe('motor de esquema contra a grade de referência', () => {
    it('a grade é a do motor que está no disco', async () => {
        const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(fonte));
        const sha256 = [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('');
        expect(
            sha256,
            'O motor mudou: rode `node scripts/gerar-referencia-do-esquema.mjs` e confira o C# do menu',
        ).toBe(referencia.sha256);
        expect(referencia.versao).toBe(ESQUEMA_VERSAO);
    });

    it('os tokens saem com os nomes e na ordem da grade', () => {
        expect(Object.keys(derivarEsquema().tokens)).toEqual(referencia.tokens);
    });

    it('dá a mesma cor em todos os casos', () => {
        expect(referencia.casos.length).toBeGreaterThanOrEqual(300);
        for (const caso of referencia.casos) {
            const [ambiente, acao, marca] = caso.s;
            const e = derivarEsquema({ ambiente, acao, marca }, caso.f ?? undefined);
            const obtido = {
                m: e.modo,
                t: Object.values(e.tokens).join(' '),
                a: e.ajustes.map((a) => `${a.token}=${a.obtido}`).join(' '),
            };
            expect(obtido, JSON.stringify(caso.s)).toEqual({ m: caso.m, t: caso.t, a: caso.a });
        }
    });
});

// A grade cobre só derivarEsquema: estes seguram o resto do motor.
describe('card de cor livre e vidro', () => {
    it.each(['#ff0000', '#808080', '#ffd400', '#0b1822', '#777'])(
        'o texto sobre %s tem 4,5:1, também no respiro',
        (cor) => {
            expect(contraste(tintaSobre(cor), cor)).toBeGreaterThanOrEqual(4.5);
            expect(contraste(tintaSobre(cor), respiroDe(cor))).toBeGreaterThanOrEqual(4.5);
        },
    );

    it('o véu escurece sob tinta branca e clareia sob tinta escura', () => {
        expect(veuSobre('#0b1822')).toBe('rgba(0, 0, 0, .24)');
        expect(veuSobre('#ffffff')).toBe('rgba(255, 255, 255, .45)');
    });

    it('os fundos da marca escolhem o vidro do tom deles', () => {
        expect(derivarVidro('marca-escura').modo).toBe('escuro');
        expect(derivarVidro('marca-clara').modo).toBe('claro');
        expect(derivarVidro('marca-escura', null, { modo: 'claro' }).classe).toBe('ct-app--vidro-claro');
    });
});

describe('aplicarEsquema', () => {
    it('com alvo, grava só no elemento e remove tudo com esquema nulo', () => {
        const alvo = document.createElement('div');
        const e = derivarEsquema();
        aplicarEsquema(e, alvo);
        expect(alvo.style.getPropertyValue('--ct-action')).toBe(e.tokens['--ct-action']);
        expect(alvo.getAttribute('data-ct-mode')).toBe(e.modo);
        expect(document.documentElement.hasAttribute('data-theme')).toBe(false);

        aplicarEsquema(null, alvo);
        expect(alvo.style.getPropertyValue('--ct-action')).toBe('');
        expect(alvo.hasAttribute('data-ct-mode')).toBe(false);
    });
});
