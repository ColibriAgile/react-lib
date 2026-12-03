import { forwardRef, type ButtonHTMLAttributes } from 'react';

import { classes } from './classes';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    /**
     * `principal` (`.cm-btn--primary`), `secundario` (`.cm-btn`) ou `perigoTexto` (`.cm-btn--danger-text`): a ação
     * destrutiva secundária, como excluir dentro do diálogo de edição do item (DESIGN.md do kit, seção 7, "Botões").
     */
    variante: 'principal' | 'secundario' | 'perigoTexto';
    /** `pequeno` usa `.cm-btn--sm` (28 px). */
    tamanho?: 'normal' | 'pequeno';
}

const VARIANTES: Record<ButtonProps['variante'], string | undefined> = {
    principal: 'cm-btn--primary',
    secundario: undefined,
    perigoTexto: 'cm-btn--danger-text',
};

/**
 * Botão do kit (`.cm-btn`). Botões lado a lado ficam sempre num `ButtonGroup` (regra dos botões adjacentes). Aceita
 * `ref`, para o app devolver o foco ao botão.
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
    { variante, tamanho = 'normal', className, type = 'button', ...props },
    ref,
) {
    const classe = classes('cm-btn', VARIANTES[variante], tamanho === 'pequeno' && 'cm-btn--sm', className);
    return <button ref={ref} type={type} className={classe} {...props} />;
});
