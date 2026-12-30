'use client';

import { useEffect, useRef, useState } from 'react';

import { Button } from './Button';
import type { SementesEsquema } from './esquema/colibri-esquema';
import { sugerirPelaLogo, type PaletaDaLogo } from './esquema/paleta-da-logo';
import { PaletteSuggestion, type TextosPaleta } from './PaletteSuggestion';

export interface TextosLogoPalette {
    sugerir: string;
    lendo: string;
    falha: (causa: string) => string;
    aplicada: string;
    naoAplicada: (causa: string) => string;
    paleta?: Partial<TextosPaleta>;
}

export const TEXTOS_LOGO_PALETTE_PADRAO: TextosLogoPalette = {
    sugerir: 'Sugerir cores pela logo',
    lendo: 'Lendo as cores da logo…',
    falha: (causa) => `Não foi possível sugerir as cores. ${causa} A logo continua gravada.`,
    aplicada: 'Cores da logo aplicadas.',
    naoAplicada: (causa) => `Não foi possível aplicar as cores. ${causa}`,
};

export interface LogoPaletteProps {
    /** O endereço da logo gravada, na mesma origem da página; `null` sem logo. */
    logo: string | null;
    /**
     * O lojista aceitou: o produto grava ou põe no rascunho. Devolva a promessa da gravação: o aviso de cores aplicadas
     * espera por ela, e a rejeição mantém a sugestão aberta, com a causa.
     */
    aoUsar: (sementes: SementesEsquema) => void | Promise<void>;
    textos?: Partial<TextosLogoPalette>;
}

/** O fim de um pedido: as cores, a causa da falha ou o aviso de que foram aplicadas. */
type Resultado = { paleta?: PaletaDaLogo; falha?: string; aviso?: string };

/**
 * As cores sugeridas pela logo gravada: sozinhas quando a logo muda (o envio) e pelo botão, para quem já tinha logo.
 * Nenhuma cor vale antes de `aoUsar`. Sem logo, não aparece nada.
 */
export function LogoPalette({ logo, aoUsar, textos }: LogoPaletteProps) {
    const t = { ...TEXTOS_LOGO_PALETTE_PADRAO, ...textos };
    const [vista, setVista] = useState(logo);
    // Um objeto por pedido: pedir de novo a mesma logo refaz a leitura.
    const [pedido, setPedido] = useState<{ url: string } | null>(null);
    const [resultado, setResultado] = useState<Resultado | null>(null);
    const botao = useRef<HTMLButtonElement>(null);
    const lendo = pedido !== null && resultado === null;
    const [aplicando, setAplicando] = useState(false);
    const ocupado = lendo || aplicando;

    function pedir(url: string | null) {
        setPedido(url ? { url } : null);
        setResultado(null);
    }

    // A logo mudou depois de aberta a página: foi enviada (sugere) ou removida (fecha).
    if (logo !== vista) {
        setVista(logo);
        pedir(logo);
    }

    useEffect(() => {
        if (!pedido) return;
        // A leitura da logo anterior chega depois da troca e é descartada.
        let vale = true;
        sugerirPelaLogo(pedido.url).then(
            (paleta) => vale && setResultado({ paleta }),
            (e: unknown) => vale && setResultado({ falha: e instanceof Error ? e.message : '' }),
        );
        return () => {
            vale = false;
        };
    }, [pedido]);

    // O botão que tinha o foco some com a sugestão: o foco volta para o de sugerir.
    function dispensar() {
        setPedido(null);
        setResultado(null);
        botao.current?.focus();
    }

    async function usar(sementes: SementesEsquema) {
        const este = resultado;
        // A logo pode ser trocada durante a gravação: o desfecho só vale para a sugestão que foi aceita.
        const concluir = (novo: Resultado) => setResultado((atual) => (atual === este ? novo : atual));
        setAplicando(true);
        try {
            await aoUsar(sementes);
            concluir({ aviso: t.aplicada });
        } catch (e) {
            concluir({ ...este, aviso: t.naoAplicada(e instanceof Error ? e.message : '') });
        } finally {
            setAplicando(false);
            botao.current?.focus();
        }
    }

    if (!logo) return null;
    return (
        <div className="cr-paleta-da-logo">
            <Button ref={botao} variante="secundario" aria-disabled={ocupado} onClick={() => !ocupado && pedir(logo)}>
                {t.sugerir}
            </Button>
            <p role="status" className="cr-paleta__origem">
                {lendo ? t.lendo : resultado?.falha !== undefined ? t.falha(resultado.falha) : resultado?.aviso}
            </p>
            {resultado?.paleta ? (
                <PaletteSuggestion
                    paleta={resultado.paleta}
                    textos={t.paleta}
                    ocupado={aplicando}
                    aoUsar={(sementes) => void usar(sementes)}
                    aoDispensar={dispensar}
                />
            ) : null}
        </div>
    );
}
