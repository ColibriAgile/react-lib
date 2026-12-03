import type { ReactNode } from 'react';

import { classes } from './classes';

export interface ButtonGroupProps {
    children: ReactNode;
    /** `aria-label` do grupo, quando os botões sozinhos não dizem do que se trata. */
    rotulo?: string;
    /** Grupo de alternância ou ordenação (`.cm-btn-group--compact`). */
    compacto?: boolean;
    className?: string;
}

/**
 * Grupo de botões do kit (`.cm-btn-group`): bordas compartilhadas, largura mínima igual e o principal na extremidade
 * direita. Botões de grupo não levam ícone.
 */
export function ButtonGroup({ children, rotulo, compacto = false, className }: ButtonGroupProps) {
    return (
        <div
            className={classes('cm-btn-group', compacto && 'cm-btn-group--compact', className)}
            role="group"
            aria-label={rotulo}
        >
            {children}
        </div>
    );
}
