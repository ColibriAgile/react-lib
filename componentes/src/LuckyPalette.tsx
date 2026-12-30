'use client';

import { useRef, useState } from 'react';

import { Button } from './Button';
import type { SementesEsquema } from './esquema/colibri-esquema';
import { sortearTrio } from './esquema/trios-da-sorte';
import { PaletteSuggestion, TEXTOS_PALETA_PADRAO, type TextosPaleta } from './PaletteSuggestion';

export interface TextosLuckyPalette {
    sortear: string;
    explicacao: string;
    aplicada: string;
    naoAplicada: (causa: string) => string;
    paleta: Partial<TextosPaleta>;
}

export const TEXTOS_LUCKY_PALETTE_PADRAO: TextosLuckyPalette = {
    sortear: 'Estou com sorte',
    explicacao: 'Três cores que combinam, com a leitura garantida. Nada muda até você usar estas cores.',
    aplicada: 'Cores aplicadas.',
    naoAplicada: (causa) => `Não foi possível aplicar as cores. ${causa}`,
    paleta: { titulo: 'Cores sorteadas' },
};

export interface LuckyPaletteProps {
    /**
     * O lojista aceitou: o produto grava ou põe no rascunho. Devolva a promessa da gravação: o aviso de cores aplicadas
     * espera por ela, e a rejeição mantém a sugestão aberta, com a causa.
     */
    aoUsar: (sementes: SementesEsquema) => void | Promise<void>;
    textos?: Partial<TextosLuckyPalette>;
}

/**
 * O botão «Estou com sorte»: sorteia um trio de cores do catálogo e o mostra. Clicar de novo sorteia outro, sempre
 * diferente do anterior. Nenhuma cor vale antes de `aoUsar`.
 */
export function LuckyPalette({ aoUsar, textos }: LuckyPaletteProps) {
    const t = { ...TEXTOS_LUCKY_PALETTE_PADRAO, ...textos };
    const paleta = { ...TEXTOS_PALETA_PADRAO, ...TEXTOS_LUCKY_PALETTE_PADRAO.paleta, ...t.paleta };
    const [sementes, setSementes] = useState<SementesEsquema | null>(null);
    const [aviso, setAviso] = useState('');
    const [aplicando, setAplicando] = useState(false);
    const botao = useRef<HTMLButtonElement>(null);

    // O botão que tinha o foco some com a sugestão: o foco volta para o de sortear.
    function mostrar(novas: SementesEsquema | null, novoAviso = '') {
        setSementes(novas);
        setAviso(novoAviso);
        botao.current?.focus();
    }

    async function usar(escolhidas: SementesEsquema) {
        setAplicando(true);
        try {
            await aoUsar(escolhidas);
            mostrar(null, t.aplicada);
        } catch (e) {
            mostrar(escolhidas, t.naoAplicada(e instanceof Error ? e.message : ''));
        } finally {
            setAplicando(false);
        }
    }

    // No segundo sorteio só mudam os códigos na caixa, e o leitor de tela não os leria: a região de estado diz as cores.
    const anuncio = sementes
        ? `${paleta.titulo}: ${paleta.cores.ambiente} ${sementes.ambiente}, ${paleta.cores.marca} ${sementes.marca}, ${paleta.cores.acao} ${sementes.acao}.`
        : '';

    return (
        <div className="cr-paleta-da-logo">
            <Button
                ref={botao}
                variante="secundario"
                aria-disabled={aplicando}
                onClick={() => !aplicando && mostrar(sortearTrio().sementes)}
            >
                {t.sortear}
            </Button>
            <p role="status" className={aviso ? 'cr-paleta__origem' : 'cr-oculto'}>
                {aviso || anuncio}
            </p>
            {sementes ? (
                <PaletteSuggestion
                    paleta={{ sementes }}
                    explicacao={t.explicacao}
                    textos={paleta}
                    ocupado={aplicando}
                    aoUsar={(escolhidas) => void usar(escolhidas)}
                    aoDispensar={() => mostrar(null)}
                />
            ) : null}
        </div>
    );
}
