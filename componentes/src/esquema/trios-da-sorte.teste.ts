import { gerarTrios } from '../../scripts/gerar-trios-da-sorte.mjs';
import { derivarEsquema, distancia, DISTANCIA_MINIMA, oklch } from './colibri-esquema';
import { sortearTrio, TRIOS_DA_SORTE, type HarmoniaDoTrio, type TrioDaSorte } from './trios-da-sorte';
import catalogo from './trios-da-sorte.json';
import texto from './trios-da-sorte.json?raw';

/** Os ângulos da marca e da ação a partir do fundo, escritos aqui de novo: o gerador não julga a si mesmo. */
const ANGULOS: Record<HarmoniaDoTrio, [marca: number, acao: number]> = {
    analoga: [30, 330],
    complementar: [0, 180],
    split: [150, 210],
    triade: [120, 240],
    tetrade: [90, 180],
};
const chave = ({ sementes }: TrioDaSorte) => Object.values(sementes).join(' ');

function desvio(cor: string, fundo: string, angulo: number): number {
    const d = Math.abs(oklch(cor).h - oklch(fundo).h - angulo) % 360;
    return Math.min(d, 360 - d);
}

describe('catálogo do «Estou com sorte»', () => {
    it('todo trio passa no motor sem ajuste, no modo do fundo, com as três cores longe entre si', () => {
        for (const trio of TRIOS_DA_SORTE) {
            const { ambiente, marca, acao } = trio.sementes;
            const esquema = derivarEsquema(trio.sementes);
            expect(esquema.ajustes, chave(trio)).toEqual([]);
            expect(esquema.modo, chave(trio)).toBe(trio.modo);
            for (const [a, b] of [
                [ambiente, marca],
                [ambiente, acao],
                [marca, acao],
            ] as const)
                expect(distancia(a, b), `${a} e ${b}`).toBeGreaterThanOrEqual(DISTANCIA_MINIMA);
        }
    });

    it('a marca e a ação ficam nos ângulos da harmonia, a partir do matiz do fundo', () => {
        for (const trio of TRIOS_DA_SORTE) {
            const { ambiente, marca, acao } = trio.sementes;
            const [daMarca, daAcao] = ANGULOS[trio.harmonia];
            // O fundo quase não tem croma, e o arredondamento em hex desloca o matiz dele em alguns graus. Entre as duas
            // cores fortes, o ângulo é justo.
            expect(desvio(marca, ambiente, daMarca), chave(trio)).toBeLessThan(4);
            expect(desvio(acao, ambiente, daAcao), chave(trio)).toBeLessThan(4);
            expect(desvio(acao, marca, daAcao - daMarca), chave(trio)).toBeLessThan(2);
        }
    });

    it('metade dos fundos é clara, cada harmonia tem 6 trios ou mais por modo, e nenhum se repete', () => {
        const claros = TRIOS_DA_SORTE.filter((t) => t.modo === 'light');
        expect(claros.length * 2).toBe(TRIOS_DA_SORTE.length);
        for (const modo of ['light', 'dark'])
            for (const harmonia of Object.keys(ANGULOS))
                expect(
                    TRIOS_DA_SORTE.filter((t) => t.modo === modo && t.harmonia === harmonia).length,
                    `${modo} ${harmonia}`,
                ).toBeGreaterThanOrEqual(6);
        expect(new Set(TRIOS_DA_SORTE.map(chave)).size).toBe(TRIOS_DA_SORTE.length);
    });

    it('o arquivo é a saída atual do gerador, e é leve', () => {
        expect(catalogo, 'Rode `node scripts/gerar-trios-da-sorte.mjs` e commite o JSON').toEqual(gerarTrios());
        expect(texto.length).toBeLessThan(20_000);
    });
});

describe('sortearTrio', () => {
    it.each([0, 0.5, 0.999999])('com o aleatório parado em %d, nunca repete o anterior', (valor) => {
        let anterior = sortearTrio(() => valor);
        for (let i = 0; i < 5; i++) {
            const trio = sortearTrio(() => valor);
            expect(trio).toBeDefined();
            expect(trio).not.toBe(anterior);
            anterior = trio;
        }
    });

    it('com o aleatório de verdade, muitos sorteios seguidos nunca repetem o anterior', () => {
        let anterior = sortearTrio();
        for (let i = 0; i < 10_000; i++) {
            const trio = sortearTrio();
            if (!trio || trio === anterior) expect.fail(`o sorteio ${i} repetiu ou saiu do catálogo`);
            anterior = trio;
        }
    });

    it('todo trio do catálogo pode sair', () => {
        const vistos = new Set<TrioDaSorte>();
        const total = TRIOS_DA_SORTE.length;
        for (let i = 0; i < total * 2; i++) vistos.add(sortearTrio(() => (i % total) / total));
        expect(vistos.size).toBe(total);
    });
});
