import { derivarEsquema, distancia, DISTANCIA_MINIMA, ESQUEMA_PADRAO, oklch, oklchParaHex } from './colibri-esquema';
import { lerPixelsDaImagem, sugerirEsquema } from './paleta-da-logo';

/** Uma imagem com tantos pixels de cada cor; `#rrggbbaa` leva o alfa. */
function imagem(...partes: [cor: string, pixels: number][]): Uint8ClampedArray {
    const dados: number[] = [];
    for (const [cor, pixels] of partes) {
        const v = [1, 3, 5, 7].map((i) => (cor.length > i ? parseInt(cor.slice(i, i + 2), 16) : 255));
        for (let i = 0; i < pixels; i++) dados.push(...v);
    }
    return new Uint8ClampedArray(dados);
}

function conferirTrio(pixels: Uint8ClampedArray, nome: string) {
    const { sementes } = sugerirEsquema(pixels);
    const { ambiente, marca, acao } = sementes;
    for (const [a, b] of [
        [ambiente, marca],
        [ambiente, acao],
        [marca, acao],
    ] as const) {
        expect(distancia(a, b), `${nome}: ${a} e ${b}`).toBeGreaterThanOrEqual(DISTANCIA_MINIMA);
    }
    expect(() => derivarEsquema(sementes), nome).not.toThrow();
}

describe('sugerirEsquema', () => {
    it('descarta o branco, o preto e o transparente, mesmo quando ocupam quase tudo', () => {
        const { sementes, origem } = sugerirEsquema(
            imagem(['#ffffff', 5000], ['#000000', 3000], ['#00ff0000', 4000], ['#c8102e', 300], ['#0057b8', 200]),
        );
        expect(origem).toBe('logo');
        expect(sementes.marca).toBe('#c8102e');
        expect(sementes.acao).toBe('#0057b8');
    });

    it('ordena por croma x cobertura: nem só a mais viva, nem só a maior', () => {
        // O vermelho tem mais croma; o azul-acinzentado, mais área.
        expect(sugerirEsquema(imagem(['#d50000', 500], ['#5b7a99', 600])).sementes.marca).toBe('#d50000');
        expect(sugerirEsquema(imagem(['#d50000', 100], ['#5b7a99', 1400])).sementes.marca).toBe('#5b7a99');
    });

    it('a borda suavizada e o ruído não viram cor da loja', () => {
        const { sementes } = sugerirEsquema(imagem(['#c8102e', 900], ['#e3808f', 12], ['#00a651', 8]));
        expect(sementes.marca).toBe('#c8102e');
        expect(sementes.acao).not.toBe('#00a651');
    });

    it('dois tons quase iguais contam como uma cor só', () => {
        expect(sugerirEsquema(imagem(['#c8102e', 500], ['#bd0f2b', 500])).origem).toBe('uma-cor');
    });

    it('logo de duas cores: o fundo é um tom suave da marca, claro ou escuro conforme as cores pedem', () => {
        const escuras = sugerirEsquema(imagem(['#7a1020', 500], ['#0b3d91', 400])).sementes;
        const claras = sugerirEsquema(imagem(['#ffd54a', 500], ['#7fe0c0', 400])).sementes;
        expect(oklch(escuras.ambiente).l).toBeGreaterThan(0.9);
        expect(oklch(claras.ambiente).l).toBeLessThan(0.3);
        expect(oklch(escuras.ambiente).c).toBeLessThan(0.04);
        expect(derivarEsquema(escuras).modo).toBe('light');
        expect(derivarEsquema(claras).modo).toBe('dark');
    });

    it('logo de uma cor: a ação é calculada, sem repetir a marca', () => {
        const { sementes, origem } = sugerirEsquema(imagem(['#ffffff', 900], ['#0057b8', 300]));
        expect(origem).toBe('uma-cor');
        expect(sementes.marca).toBe('#0057b8');
        expect(new Set(Object.values(sementes)).size).toBe(3);
    });

    it.each([
        ['preta', imagem(['#000000', 100])],
        ['branca', imagem(['#ffffff', 100])],
        ['cinza', imagem(['#808080', 100])],
        ['transparente', imagem(['#c8102e00', 100])],
        ['vazia', new Uint8ClampedArray()],
    ])('logo %s: o trio padrão, e diz que não havia cor', (_nome, pixels) => {
        expect(sugerirEsquema(pixels)).toEqual({ sementes: ESQUEMA_PADRAO, origem: 'sem-cor' });
    });

    it('para qualquer cor e qualquer par, as três ficam longe entre si e o motor as aceita', () => {
        const cores: string[] = [];
        for (const l of [0.15, 0.35, 0.55, 0.75, 0.95])
            for (let h = 0; h < 360; h += 40) cores.push(oklchParaHex({ l, c: 0.18, h }));
        for (const a of cores) {
            conferirTrio(imagem([a, 60]), a);
            for (const b of cores) conferirTrio(imagem([a, 60], [b, 40]), `${a} + ${b}`);
        }
    }, 30_000);

    it('a mesma imagem dá o mesmo trio, em menos de 100 ms com 128 x 128 px de cores variadas', () => {
        const pixels = new Uint8ClampedArray(128 * 128 * 4);
        let n = 7;
        for (let i = 0; i < pixels.length; i++) {
            n = (n * 1103515245 + 12345) % 2147483648;
            pixels[i] = i % 4 === 3 ? 255 : n >> 16;
        }
        const primeira = sugerirEsquema(pixels);
        const tempos = [1, 2, 3].map(() => {
            const inicio = performance.now();
            expect(sugerirEsquema(pixels)).toEqual(primeira);
            return performance.now() - inicio;
        });
        expect(Math.min(...tempos)).toBeLessThan(100);
    });
});

describe('lerPixelsDaImagem', () => {
    afterEach(() => vi.restoreAllMocks());

    function preparar(largura: number, altura: number) {
        const drawImage = vi.fn();
        const data = new Uint8ClampedArray(4);
        vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
            drawImage,
            getImageData: () => ({ data }),
        } as unknown as never);
        HTMLImageElement.prototype.decode = () => Promise.resolve();
        vi.spyOn(HTMLImageElement.prototype, 'naturalWidth', 'get').mockReturnValue(largura);
        vi.spyOn(HTMLImageElement.prototype, 'naturalHeight', 'get').mockReturnValue(altura);
        return { drawImage, data };
    }

    it.each([
        [1000, 500, 128, 64],
        [40, 20, 40, 20],
        [0, 0, 128, 128],
    ])('%i x %i é lida em %i x %i', async (largura, altura, w, h) => {
        const { drawImage, data } = preparar(largura, altura);
        expect(await lerPixelsDaImagem('/photos/logo.webp')).toBe(data);
        expect(drawImage).toHaveBeenCalledWith(expect.anything(), 0, 0, w, h);
    });

    it('imagem que não abre rejeita com uma frase', async () => {
        preparar(10, 10);
        HTMLImageElement.prototype.decode = () => Promise.reject(new Error('x'));
        await expect(lerPixelsDaImagem('/nada')).rejects.toThrow('Não foi possível abrir a logo');
    });
});
