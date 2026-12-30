// O catálogo do botão «Estou com sorte» (src/esquema/trios-da-sorte.json): trios de cores harmônicos em OKLCH que o
// motor de esquema aceita sem ajustar nenhuma cor. A tela só sorteia; nenhum trio é calculado nela.
//
// Quem confere: src/esquema/trios-da-sorte.teste.ts, que julga cada trio e compara o arquivo com a saída daqui. Mudou o
// motor ou uma regra abaixo? Rode o script e commite o JSON junto.
//
// Uso, em componentes/:  node scripts/gerar-trios-da-sorte.mjs
// O Node lê o TypeScript direto (22.18 ou mais novo): sem dependência e sem passo de build.
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
    contraste,
    CONTRASTE,
    derivarEsquema,
    distancia,
    DISTANCIA_MINIMA,
    ESQUEMA_VERSAO,
    oklch,
    oklchParaHex,
} from '../src/esquema/colibri-esquema.ts';

// O fundo dá o matiz de base; estes são os ângulos da marca e da ação a partir dele.
const HARMONIAS = {
    analoga: { marca: 30, acao: -30 },
    complementar: { marca: 0, acao: 180 },
    split: { marca: 150, acao: 210 },
    triade: { marca: 120, acao: 240 },
    tetrade: { marca: 90, acao: 180 },
};
// Os mesmos fundos suaves da sugestão pela logo (paleta-da-logo.ts).
const FUNDOS = { light: { l: 0.97, c: 0.02 }, dark: { l: 0.2, c: 0.03 } };
const CROMA_DA_MARCA = 0.14;
const CROMA_DA_ACAO = 0.16;
// De 0,35 a 0,85, em passos de 0,05.
const LUMINOSIDADES = Array.from({ length: 11 }, (_, i) => (35 + i * 5) / 100);
const PASSO_DO_MATIZ = 15;
// Um trio por faixa do círculo de cores: o catálogo cobre todos os tons, sem trios quase iguais.
const FAIXA_DE_MATIZ = 45;
// Nenhum fundo claro de matiz 90 a 120 passa sem ajuste. Começando em 15, eles se dividem entre duas faixas, e toda
// faixa tem um fundo que passa.
const PRIMEIRO_MATIZ = 15;

function aceito(sementes, modo) {
    const { ambiente, marca, acao } = sementes;
    // Atalho: quem julga é o motor, mas ele é lento, e estes dois limites ele nunca deixa passar.
    if (contraste(marca, ambiente) < CONTRASTE.texto || contraste(acao, ambiente) < CONTRASTE.componente) return false;
    const longe = (a, b) => distancia(a, b) >= DISTANCIA_MINIMA;
    if (!longe(marca, acao) || !longe(marca, ambiente) || !longe(acao, ambiente)) return false;
    const esquema = derivarEsquema(sementes);
    return esquema.modo === modo && esquema.ajustes.length === 0;
}

/** A mesma cor em todas as luminosidades, com o croma que coube no sRGB. */
function tons(c, h) {
    return LUMINOSIDADES.map((l) => {
        const hex = oklchParaHex({ l, c, h });
        // Em milésimos: a diferença que só vem do arredondamento em hex conta como empate.
        return { hex, croma: Math.round(oklch(hex).c * 1000) };
    });
}

/** O trio mais vivo (croma da marca mais o da ação) da faixa que começa em `inicio`; no empate, o primeiro da grade. */
function melhorDaFaixa(modo, angulos, inicio) {
    const candidatos = [];
    for (let h = inicio; h < inicio + FAIXA_DE_MATIZ; h += PASSO_DO_MATIZ) {
        const ambiente = oklchParaHex({ ...FUNDOS[modo], h });
        const acoes = tons(CROMA_DA_ACAO, h + angulos.acao);
        for (const marca of tons(CROMA_DA_MARCA, h + angulos.marca))
            for (const acao of acoes)
                candidatos.push({
                    croma: marca.croma + acao.croma,
                    sementes: { ambiente, marca: marca.hex, acao: acao.hex },
                });
    }
    return candidatos.sort((a, b) => b.croma - a.croma).find((c) => aceito(c.sementes, modo))?.sementes;
}

/** O catálogo inteiro. Sem sorteio nem data: rodar de novo dá sempre o mesmo resultado. */
export function gerarTrios() {
    const grupos = Object.keys(FUNDOS).map((modo) =>
        Object.entries(HARMONIAS).flatMap(([harmonia, angulos]) => {
            const trios = [];
            for (let inicio = PRIMEIRO_MATIZ; inicio < PRIMEIRO_MATIZ + 360; inicio += FAIXA_DE_MATIZ) {
                const sementes = melhorDaFaixa(modo, angulos, inicio);
                if (sementes) trios.push({ modo, harmonia, sementes });
            }
            return trios;
        }),
    );
    return {
        gerador: 'react-lib: componentes/scripts/gerar-trios-da-sorte.mjs',
        versao: ESQUEMA_VERSAO,
        trios: grupos.flat(),
    };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
    const saida = fileURLToPath(new URL('../src/esquema/trios-da-sorte.json', import.meta.url));
    const catalogo = gerarTrios();
    // Um trio por linha: a mudança de um aparece sozinha no diff.
    const linhas = catalogo.trios.map((t) => '        ' + JSON.stringify(t)).join(',\n');
    writeFileSync(
        saida,
        `{\n    "gerador": ${JSON.stringify(catalogo.gerador)},\n    "versao": ${JSON.stringify(catalogo.versao)},\n    "trios": [\n${linhas}\n    ]\n}\n`,
    );
    console.log(`${catalogo.trios.length} trios → ${saida}`);
}
