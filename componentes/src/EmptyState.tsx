import type { ReactNode } from 'react';

import { classes } from './classes';

export interface EmptyStateProps {
    titulo: string;
    /** Uma frase sobre o que falta ou o que vai aparecer aqui. */
    texto?: ReactNode;
    /** Classe do Bootstrap Icons sem o prefixo `bi `. */
    icone?: string;
    tom?: 'neutro' | 'sucesso' | 'perigo';
}

/** Estado vazio (`.cm-empty`): ícone e uma frase. Sem o dado real, é ele que diz o que falta, nunca dado inventado. */
export function EmptyState({ titulo, texto, icone = 'bi-inbox', tom = 'neutro' }: EmptyStateProps) {
    return (
        <div
            className={classes(
                'cm-empty',
                tom === 'sucesso' && 'cm-empty--success',
                tom === 'perigo' && 'cm-empty--danger',
            )}
        >
            <i className={`bi ${icone}`} aria-hidden="true" />
            <div>
                <strong>{titulo}</strong>
                {texto && <span>{texto}</span>}
            </div>
        </div>
    );
}

export interface LoadingProps {
    /** O que está carregando (ex.: "Carregando as lojas"). */
    rotulo: string;
}

/** Carregamento: `bi-arrow-repeat` girando (`.cm-spin`) no lugar do estado vazio, com `role="status"`. */
export function Loading({ rotulo }: LoadingProps) {
    return (
        <div className="cm-empty" role="status">
            <i className="bi bi-arrow-repeat cm-spin" aria-hidden="true" />
            <div>
                <strong>{rotulo}</strong>
            </div>
        </div>
    );
}
