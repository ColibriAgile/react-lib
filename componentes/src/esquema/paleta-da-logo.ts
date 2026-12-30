/*
 * Colibri UI — as três cores do lojista sugeridas pela logo (perfil Operação).
 *
 * A imagem é reduzida num canvas do navegador e as cores dela são agrupadas em OKLab. As duas mais fortes (croma vezes
 * cobertura) viram a marca e a ação; o fundo é um tom suave da marca, claro ou escuro, o que o motor de contraste menos
 * precisar corrigir. As três ficam sempre a DISTANCIA_MINIMA ou mais entre si, para qualquer imagem.
 *
 * É só uma sugestão: quem chama mostra o trio e grava quando o lojista aceita. As mesmas regras do motor valem aqui:
 * sem dependências, sintaxe de tipo que se apaga, saída em hex (#rrggbb).
 */
import {
    derivarEsquema,
    distancia,
    DISTANCIA_MINIMA,
    ESQUEMA_PADRAO,
    marcaAutomatica,
    oklch,
    oklchParaHex,
    rgbParaHex,
    rgbParaOklch,
    type SementesEsquema,
} from './colibri-esquema';

/** De onde saiu o trio: das cores da logo, de uma cor só (a ação é calculada) ou do padrão (logo sem cor). */
export type OrigemDaPaleta = 'logo' | 'uma-cor' | 'sem-cor';

export interface PaletaDaLogo {
    sementes: SementesEsquema;
    origem: OrigemDaPaleta;
}

/** O maior lado da imagem na leitura, em px: basta para as cores e mantém o cálculo curto. */
const LADO_MAXIMO = 128;
/** Abaixo deste alfa (0 a 255) o pixel é fundo transparente. */
const ALFA_MINIMO = 128;
/** Croma abaixo do qual a cor é um neutro: branco, preto ou cinza. */
const CROMA_NEUTRO = 0.04;
const LUZ_QUASE_BRANCA = 0.93;
const LUZ_QUASE_PRETA = 0.25;
/** Parte mínima dos pixels que valem: menos que isso é borda suavizada ou ruído. */
const COBERTURA_MINIMA = 0.02;
const GRUPOS = 6;
const VOLTAS = 12;
/** Tons mais próximos que isto (OKLab, 0 a 100) são a mesma cor da logo, com sombra ou compressão. */
const MESMA_COR = 10;

const FUNDO_CLARO = { l: 0.97, c: 0.02 };
const FUNDO_ESCURO = { l: 0.2, c: 0.03 };

interface Ponto {
    l: number;
    a: number;
    b: number;
    peso: number;
    hex: string;
}
interface Grupo {
    centro: { l: number; a: number; b: number };
    pontos: Ponto[];
}
interface Candidata {
    hex: string;
    peso: number;
}

/* Conta as cores da imagem em 5 bits por canal e deixa de fora o transparente, o quase-branco e o quase-preto. */
function contarCores(pixels: ArrayLike<number>): Ponto[] {
    const caixas = new Map<number, [number, number, number, number]>();
    for (let i = 0; i + 3 < pixels.length; i += 4) {
        if (pixels[i + 3]! < ALFA_MINIMO) continue;
        const r = pixels[i]!,
            g = pixels[i + 1]!,
            b = pixels[i + 2]!;
        const chave = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
        const caixa = caixas.get(chave);
        if (caixa) {
            caixa[0] += r;
            caixa[1] += g;
            caixa[2] += b;
            caixa[3] += 1;
        } else caixas.set(chave, [r, g, b, 1]);
    }
    const pontos: Ponto[] = [];
    caixas.forEach(([r, g, b, peso]) => {
        const rgb: [number, number, number] = [r / peso / 255, g / peso / 255, b / peso / 255];
        const cor = rgbParaOklch(rgb);
        if (cor.c < CROMA_NEUTRO && (cor.l > LUZ_QUASE_BRANCA || cor.l < LUZ_QUASE_PRETA)) return;
        const h = (cor.h * Math.PI) / 180;
        pontos.push({ l: cor.l, a: cor.c * Math.cos(h), b: cor.c * Math.sin(h), peso, hex: rgbParaHex(rgb) });
    });
    return pontos;
}

function afastamento(p: { l: number; a: number; b: number }, q: { l: number; a: number; b: number }): number {
    return (p.l - q.l) ** 2 + (p.a - q.a) ** 2 + (p.b - q.b) ** 2;
}

/* k-means em OKLab. O início é fixo (a cor mais presente e, depois, a mais distante das já escolhidas, pesada pela
 * presença), e por isso a mesma imagem dá sempre o mesmo resultado. */
function agrupar(pontos: Ponto[]): Grupo[] {
    const primeiro = pontos.reduce((maior, p) => (p.peso > maior.peso ? p : maior));
    const centros = [{ l: primeiro.l, a: primeiro.a, b: primeiro.b }];
    const perto = pontos.map((p) => afastamento(p, centros[0]!));
    while (centros.length < GRUPOS) {
        let escolhido = -1,
            maior = 0;
        pontos.forEach((p, i) => {
            const valor = p.peso * perto[i]!;
            if (valor > maior) {
                maior = valor;
                escolhido = i;
            }
        });
        if (escolhido < 0) break;
        const { l, a, b } = pontos[escolhido]!;
        const novo = { l, a, b };
        centros.push(novo);
        pontos.forEach((p, i) => (perto[i] = Math.min(perto[i]!, afastamento(p, novo))));
    }

    let grupos: Grupo[] = centros.map((centro) => ({ centro, pontos: [] }));
    for (let volta = 0; volta < VOLTAS; volta++) {
        const novos: Grupo[] = grupos.map((g) => ({ centro: g.centro, pontos: [] }));
        pontos.forEach((p) => {
            let melhor = novos[0]!,
                menor = Infinity;
            novos.forEach((g) => {
                const d = afastamento(p, g.centro);
                if (d < menor) {
                    menor = d;
                    melhor = g;
                }
            });
            melhor.pontos.push(p);
        });
        let mudou = 0;
        grupos = novos.filter((g) => g.pontos.length > 0);
        grupos.forEach((g) => {
            const total = g.pontos.reduce((s, p) => s + p.peso, 0);
            const media = (eixo: 'l' | 'a' | 'b') => g.pontos.reduce((s, p) => s + p[eixo] * p.peso, 0) / total;
            const centro = { l: media('l'), a: media('a'), b: media('b') };
            mudou = Math.max(mudou, afastamento(centro, g.centro));
            g.centro = centro;
        });
        if (mudou < 1e-8) break;
    }
    return grupos;
}

/* As cores da logo, da mais forte para a mais fraca (croma x cobertura). A cor de cada grupo é a mais presente dele, e
 * não a média, que a borda suavizada puxaria para um tom que a logo não tem. */
function coresDaLogo(pixels: ArrayLike<number>): string[] {
    const pontos = contarCores(pixels);
    if (pontos.length === 0) return [];
    const total = pontos.reduce((s, p) => s + p.peso, 0);

    const candidatas: Candidata[] = [];
    agrupar(pontos)
        .map((g) => ({
            hex: g.pontos.reduce((maior, p) => (p.peso > maior.peso ? p : maior)).hex,
            peso: g.pontos.reduce((s, p) => s + p.peso, 0),
        }))
        .sort((x, y) => y.peso - x.peso || (x.hex < y.hex ? -1 : 1))
        .forEach((c) => {
            const igual = candidatas.find((o) => distancia(o.hex, c.hex) < MESMA_COR);
            if (igual) igual.peso += c.peso;
            else candidatas.push(c);
        });

    return candidatas
        .map((c) => ({ hex: c.hex, cobertura: c.peso / total, croma: oklch(c.hex).c }))
        .filter((c) => c.cobertura >= COBERTURA_MINIMA && c.croma >= CROMA_NEUTRO)
        .sort((x, y) => y.croma * y.cobertura - x.croma * x.cobertura || (x.hex < y.hex ? -1 : 1))
        .map((c) => c.hex);
}

/* A cor com a luminosidade mais próxima da dela que fica longe de todas as outras; o matiz é o da logo. */
function afastar(cor: string, outras: string[]): string {
    const longe = (hex: string) => outras.every((o) => distancia(hex, o) >= DISTANCIA_MINIMA);
    if (longe(cor)) return cor;
    const base = oklch(cor);
    for (let passo = 1; passo <= 100; passo++) {
        for (const sinal of [1, -1]) {
            const l = base.l + sinal * passo * 0.01;
            if (l < 0 || l > 1) continue;
            const hex = oklchParaHex({ l, c: base.c, h: base.h });
            if (longe(hex)) return hex;
        }
    }
    // Duas cores vizinhas proíbem no máximo 0,8 da faixa de luminosidade, e o fundo fica numa das pontas: sempre sobra.
    throw new Error('Nenhuma luminosidade de ' + cor + ' fica longe de ' + outras.join(' e ') + '.');
}

/* O trio com o fundo pedido e o quanto ele se afasta das cores da logo: o que foi movido aqui e o que o motor ajusta. */
function montarTrio(marca: string, acao: string, tom: { l: number; c: number }) {
    const ambiente = oklchParaHex({ l: tom.l, c: Math.min(tom.c, oklch(marca).c), h: oklch(marca).h });
    const marcaFinal = afastar(marca, [ambiente]);
    const sementes: SementesEsquema = {
        ambiente,
        marca: marcaFinal,
        acao: afastar(acao, [ambiente, marcaFinal]),
    };
    const ajuste = derivarEsquema(sementes)
        .ajustes.filter((a) => a.token === '--ct-action' || a.token === '--ct-brand')
        .reduce((s, a) => s + distancia(a.pedido, a.obtido), 0);
    return { sementes, custo: ajuste + distancia(marca, sementes.marca) + distancia(acao, sementes.acao) };
}

/**
 * As três cores sugeridas para uma imagem já lida.
 * @param pixels RGBA, 4 valores de 0 a 255 por pixel, como em `ImageData.data`
 */
export function sugerirEsquema(pixels: ArrayLike<number>): PaletaDaLogo {
    const cores = coresDaLogo(pixels);
    const marca = cores[0];
    if (!marca) return { sementes: { ...ESQUEMA_PADRAO }, origem: 'sem-cor' };

    const segunda = cores.find((c) => distancia(c, marca) >= DISTANCIA_MINIMA);
    const acao = segunda ?? marcaAutomatica(marca);
    const claro = montarTrio(marca, acao, FUNDO_CLARO);
    const escuro = montarTrio(marca, acao, FUNDO_ESCURO);
    return {
        sementes: (escuro.custo < claro.custo ? escuro : claro).sementes,
        origem: segunda ? 'logo' : 'uma-cor',
    };
}

/** Lê os pixels de uma imagem da mesma origem da página, reduzida. Só no navegador; SVG também serve. */
export async function lerPixelsDaImagem(url: string): Promise<Uint8ClampedArray> {
    const img = new Image();
    img.src = url;
    try {
        await img.decode();
    } catch {
        throw new Error('Não foi possível abrir a logo para ler as cores.');
    }
    // SVG sem tamanho próprio pode vir com zero: vale o quadrado inteiro.
    const largura = img.naturalWidth || LADO_MAXIMO,
        altura = img.naturalHeight || LADO_MAXIMO;
    const escala = Math.min(1, LADO_MAXIMO / Math.max(largura, altura));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(largura * escala));
    canvas.height = Math.max(1, Math.round(altura * escala));
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) throw new Error('Este navegador não consegue ler as cores da logo.');
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return ctx.getImageData(0, 0, canvas.width, canvas.height).data;
}

/** A sugestão para a logo gravada neste endereço. Rejeita com uma frase quando a imagem não abre. */
export async function sugerirPelaLogo(url: string): Promise<PaletaDaLogo> {
    return sugerirEsquema(await lerPixelsDaImagem(url));
}
