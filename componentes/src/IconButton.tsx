import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';

import { classes } from './classes';

export interface IconButtonProps extends Omit<
    ButtonHTMLAttributes<HTMLButtonElement>,
    'title' | 'aria-label' | 'children'
> {
    /** O que a ação faz. Vira o `title` e o `aria-label`, obrigatórios no kit. */
    rotulo: string;
    /** Classe do Bootstrap Icons sem o prefixo `bi ` (ex.: `bi-pencil-square`). */
    icone: string;
    /** Ação destrutiva (`.cm-icon-btn--danger`): vermelha só no hover e sempre a última do grupo. */
    perigo?: boolean;
}

/**
 * Ação de linha (`.cm-icon-btn`): só o ícone, sem moldura. Ação indisponível fica desabilitada, sem sumir, para manter
 * o alinhamento das colunas. Aceita `ref`, para o app devolver o foco ao botão.
 */
export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
    { rotulo, icone, perigo = false, className, type = 'button', ...props },
    ref,
) {
    return (
        <button
            ref={ref}
            type={type}
            className={classes('cm-icon-btn', perigo && 'cm-icon-btn--danger', className)}
            title={rotulo}
            aria-label={rotulo}
            {...props}
        >
            <i className={`bi ${icone}`} aria-hidden="true" />
        </button>
    );
});

export interface IconGroupProps {
    children: ReactNode;
    /** `aria-label` do grupo (ex.: "Ações da loja Centro"). */
    rotulo?: string;
}

/** Grupo de ações de linha (`.cm-icon-group`), com as destrutivas por último. */
export function IconGroup({ children, rotulo }: IconGroupProps) {
    return (
        <div className="cm-icon-group" role="group" aria-label={rotulo}>
            {children}
        </div>
    );
}
