/*
 * Colibri UI — o sorteio do botão «Estou com sorte» (perfil Operação).
 *
 * O catálogo, trios-da-sorte.json, é gerado por scripts/gerar-trios-da-sorte.mjs: cores harmônicas em OKLCH que o motor
 * aceita sem ajustar nenhuma, metade com fundo claro e metade com fundo escuro. Aqui só se sorteia.
 *
 * É só uma sugestão: quem chama mostra o trio e grava quando o lojista aceita.
 */
import type { ModoEsquema, SementesEsquema } from './colibri-esquema';
import catalogo from './trios-da-sorte.json';

export type HarmoniaDoTrio = 'analoga' | 'complementar' | 'split' | 'triade' | 'tetrade';

export interface TrioDaSorte {
    /** Claro ou escuro, conforme o fundo do trio. */
    modo: ModoEsquema;
    harmonia: HarmoniaDoTrio;
    sementes: SementesEsquema;
}

export const TRIOS_DA_SORTE = catalogo.trios as readonly TrioDaSorte[];

/* A posição do último trio sorteado. Vale enquanto a página está aberta, mesmo que a tela que sorteou feche. */
let ultimo = -1;

/**
 * Um trio do catálogo, nunca o mesmo do sorteio anterior.
 * @param aleatorio devolve de 0 (incluído) a 1 (excluído), como `Math.random`
 */
export function sortearTrio(aleatorio: () => number = Math.random): TrioDaSorte {
    // Sorteia entre os outros e pula a posição do anterior.
    const outros = TRIOS_DA_SORTE.length - (ultimo < 0 ? 0 : 1);
    const sorteado = Math.floor(aleatorio() * outros);
    ultimo = ultimo >= 0 && sorteado >= ultimo ? sorteado + 1 : sorteado;
    return TRIOS_DA_SORTE[ultimo]!;
}
