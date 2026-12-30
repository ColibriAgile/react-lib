'use client';

import { useId } from 'react';

import { Button } from './Button';
import type { SementesEsquema } from './esquema/colibri-esquema';
import type { OrigemDaPaleta } from './esquema/paleta-da-logo';

export interface TextosPaleta {
    titulo: string;
    /** A frase abaixo do título, conforme a origem das cores. */
    origem: Record<OrigemDaPaleta, string>;
    cores: Record<keyof SementesEsquema, string>;
    usar: string;
    dispensar: string;
}

export const TEXTOS_PALETA_PADRAO: TextosPaleta = {
    titulo: 'Cores sugeridas pela logo',
    origem: {
        logo: 'Tiradas da sua logo. Nada muda até você usar estas cores.',
        'uma-cor':
            'A logo tem uma cor só; a cor de ação foi calculada a partir dela. Nada muda até você usar estas cores.',
        'sem-cor':
            'A logo não tem cores para aproveitar; estas são as cores padrão. Nada muda até você usar estas cores.',
    },
    cores: { ambiente: 'Fundo (60%)', marca: 'Marca (30%)', acao: 'Ação (10%)' },
    usar: 'Usar estas cores',
    dispensar: 'Dispensar',
};

const ORDEM = ['ambiente', 'marca', 'acao'] as const;

export interface PaletteSuggestionProps {
    /** As três cores e, quando vêm da logo, a origem delas, que escolhe a frase. */
    paleta: { sementes: SementesEsquema; origem?: OrigemDaPaleta };
    /** A frase abaixo do título, no lugar da frase da origem: use quando as cores não vêm da logo. */
    explicacao?: string;
    aoUsar: (sementes: SementesEsquema) => void;
    aoDispensar: () => void;
    /** Impede os dois botões enquanto o produto grava. */
    ocupado?: boolean;
    textos?: Partial<TextosPaleta>;
}

/**
 * Um trio de cores sugerido, pela logo (`sugerirPelaLogo`) ou pelo sorteio (`sortearTrio`), com o nome e o código de
 * cada cor. Só mostra e avisa: quem grava é o produto, em `aoUsar`.
 */
export function PaletteSuggestion({
    paleta,
    explicacao,
    aoUsar,
    aoDispensar,
    ocupado = false,
    textos,
}: PaletteSuggestionProps) {
    const t = { ...TEXTOS_PALETA_PADRAO, ...textos };
    const titulo = useId();
    return (
        <section className="cr-paleta" aria-labelledby={titulo}>
            <div role="status">
                <strong id={titulo}>{t.titulo}</strong>
                <p className="cr-paleta__origem">{explicacao ?? (paleta.origem && t.origem[paleta.origem])}</p>
            </div>
            <ul className="cr-paleta__cores">
                {ORDEM.map((cor) => (
                    <li key={cor}>
                        <span
                            className="cr-paleta__amostra"
                            style={{ background: paleta.sementes[cor] }}
                            aria-hidden="true"
                        />
                        <span>
                            {t.cores[cor]} <code className="cm-mono">{paleta.sementes[cor]}</code>
                        </span>
                    </li>
                ))}
            </ul>
            <div className="cr-paleta__acoes">
                <Button variante="principal" disabled={ocupado} onClick={() => aoUsar(paleta.sementes)}>
                    {t.usar}
                </Button>
                <Button variante="secundario" disabled={ocupado} onClick={aoDispensar}>
                    {t.dispensar}
                </Button>
            </div>
        </section>
    );
}
