/// <reference types="vite/client" />
import {
    aplicarEsquema,
    completarSementes,
    contraste,
    derivarEsquema,
    derivarVidro,
    ESQUEMA_PADRAO,
    ESQUEMA_VERSAO,
    ESTADOS_BASE,
    FUNDOS_DO_VIDRO,
    marcaAutomatica,
    marcaSobreVidro,
    respiroDe,
    tintaSobre,
    veuSobre,
    VIDROS,
    type ModoEsquema,
    type SementesEsquema,
} from './colibri-esquema';
import fonte from './colibri-esquema.ts?raw';
import grade from './esquema-referencia.json';

interface Caso {
    s: [string, string, string];
    f: ModoEsquema | null;
    m: ModoEsquema;
    t: string;
    a: string;
}
interface Referencia {
    versao: string;
    sha256: string;
    tokens: string[];
    marcas: { acao: string; marca: string }[];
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

describe('três sementes com papel fixo', () => {
    const MEDIAS = ['#777777', '#2e8b57', '#d9480f', '#e0452f', '#d6409f'];
    const MARCAS = ['#1b6ec2', '#b45309', '#ffffff', '#000000', '#808080', '#ffd400', ...MEDIAS];
    const FUNDOS = ['#f2f5f9', '#0b1822', '#ff0000', '#808080'];
    const comMarca = (marca: string, ambiente = '#f2f5f9') => derivarEsquema({ ambiente, acao: '#1b6ec2', marca });
    const matiz = (hex: string) => {
        const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as [number, number, number];
        return (Math.atan2(Math.sqrt(3) * (g - b), 2 * r - g - b) * 180) / Math.PI;
    };

    it.each(['ambiente', 'acao', 'marca'] as const)('sem %s, o erro diz qual semente falta', (nome) => {
        for (const vazia of [undefined, null, '']) {
            const sementes = { ...ESQUEMA_PADRAO, [nome]: vazia } as unknown as SementesEsquema;
            expect(() => derivarEsquema(sementes)).toThrow(`Semente ausente: ${nome}`);
        }
    });

    it('sem argumento, vale o esquema padrão', () => {
        expect(derivarEsquema()).toEqual(derivarEsquema(ESQUEMA_PADRAO));
    });

    it('completarSementes: marca vazia vira a automática; fundo e ação vazios, os do padrão', () => {
        expect(completarSementes({ ambiente: '#fff', acao: '#c62828', marca: null })).toEqual({
            ambiente: '#fff',
            acao: '#c62828',
            marca: '#007d89',
        });
        expect(completarSementes({ marca: '#b45309' })).toEqual({ ...ESQUEMA_PADRAO, marca: '#b45309' });
        expect(completarSementes(null)).toEqual(ESQUEMA_PADRAO);
    });

    it('completarSementes: marca escolhida igual à ação fica como está', () => {
        const repetidas = { ambiente: '#0b1822', acao: '#1b6ec2', marca: '#1b6ec2' };
        expect(completarSementes(repetidas)).toEqual(repetidas);
    });

    it('a faixa é a marca escolhida, e o texto sobre ela tem 4,5:1', () => {
        for (const marca of MARCAS) {
            const e = comMarca(marca);
            const faixa = e.tokens['--ct-band']!;
            expect(contraste(e.tokens['--ct-on-band']!, faixa), marca).toBeGreaterThanOrEqual(4.5);
            const ajuste = e.ajustes.find((a) => a.token === '--ct-band');
            if (MEDIAS.includes(marca)) expect(ajuste, marca).toMatchObject({ pedido: marca, obtido: faixa });
            else {
                expect(faixa).toBe(marca);
                expect(ajuste).toBeUndefined();
            }
        }
    });

    it('o ajuste da faixa mantém o matiz', () => {
        for (const marca of MEDIAS.slice(1)) {
            const dif = Math.abs(matiz(comMarca(marca).tokens['--ct-band']!) - matiz(marca));
            expect(Math.min(dif, 360 - dif), marca).toBeLessThan(5);
        }
    });

    it('trocar só a marca não muda o texto (a cor do preço), a ação nem os estados', () => {
        for (const ambiente of FUNDOS) {
            const semOsDaMarca = (marca: string) =>
                Object.entries(comMarca(marca, ambiente).tokens).filter(
                    ([nome]) =>
                        !['--ct-brand', '--ct-on-brand', '--ct-brand-ink', '--ct-band', '--ct-on-band'].includes(nome),
                );
            for (const marca of MARCAS) expect(semOsDaMarca(marca), marca).toEqual(semOsDaMarca('#1b6ec2'));
        }
    });

    it('sucesso, alerta e perigo são os fixos do modo em toda a grade', () => {
        for (const { s, f } of referencia.casos) {
            const e = derivarEsquema({ ambiente: s[0], acao: s[1], marca: s[2] }, f ?? undefined);
            for (const [nome, cor] of Object.entries(ESTADOS_BASE[e.modo])) expect(e.tokens[`--ct-${nome}`]).toBe(cor);
        }
    });
});

describe('marca automática', () => {
    it('a do azul Colibri é a do esquema padrão', () => {
        expect(marcaAutomatica('#1b6ec2')).toBe('#956100');
        expect(ESQUEMA_PADRAO).toMatchObject({ acao: '#1b6ec2', marca: '#956100' });
    });

    it.each([
        ['#000000', '#1b6ec2'],
        ['#ffffff', '#1b6ec2'],
        ['#5d4037', '#1b6ec2'],
        ['#7b1e2b', '#1b6ec2'],
        ['#0d2a4a', '#956100'],
        ['#607080', '#956100'],
    ])('%s girada quase não muda: vale a reserva %s', (acao, reserva) => {
        expect(marcaAutomatica(acao)).toBe(reserva);
    });

    it('nunca é a própria ação', () => {
        const repetidas: string[] = [];
        for (let i = 0; i < 4096; i++) {
            const acao = `#${[...i.toString(16).padStart(3, '0')].map((d) => d + d).join('')}`;
            if (marcaAutomatica(acao) === acao) repetidas.push(acao);
        }
        expect(repetidas).toEqual([]);
    });

    it('é a da grade, que o C# também confere', () => {
        expect(referencia.marcas.length).toBeGreaterThanOrEqual(57);
        for (const { acao, marca } of referencia.marcas) expect(marcaAutomatica(acao), acao).toBe(marca);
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

    // As amostras são o fundo como o vidro o vê; a conta do pior ponto é a de derivarVidro, refeita aqui com os tokens.
    it.each(['escuro', 'claro'] as const)(
        'a marca trocada depois tem 4,5:1 no pior ponto do vidro %s e não repete a ação',
        (modo) => {
            const IMAGEM = ['#203040', '#8a5a2b', '#c0c8d0', '#3f6b3a', '#e8d9b0'];
            const ACOES = ['#1b6ec2', '#c62828', '#166534', '#ffd400', '#0d2a4a', '#000000', '#ffffff'];
            const canais = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
            const sobre = (tinta: string, fundo: string, peso: number) => {
                const f = canais(fundo);
                const rgb = canais(tinta).map((v, i) => Math.round(v * peso + f[i]! * (1 - peso)));
                return `#${rgb.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
            };
            for (const acao of ACOES) {
                const repetida = derivarEsquema({ ambiente: '#0b1822', acao, marca: acao }, VIDROS[modo].tema);
                const nova = derivarEsquema(completarSementes({ acao }), VIDROS[modo].tema);
                for (const fundo of [
                    FUNDOS_DO_VIDRO['marca-escura']!.vivo,
                    FUNDOS_DO_VIDRO['marca-clara']!.vivo,
                    IMAGEM,
                ]) {
                    const vidro = derivarVidro(fundo, repetida, { modo });
                    const marca = marcaSobreVidro(nova.tokens['--ct-brand-ink']!, vidro);
                    const pior = Math.min(
                        ...fundo.map((f) => contraste(marca, sobre(VIDROS[modo].tinta, f, vidro.opacidade))),
                    );
                    expect(pior, `${acao} no vidro ${modo}`).toBeGreaterThanOrEqual(4.5);
                    expect(marca, `${acao} no vidro ${modo}`).not.toBe(vidro.tokens['--ct-vidro-acao']);
                }
            }
        },
    );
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
