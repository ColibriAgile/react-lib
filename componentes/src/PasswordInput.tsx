'use client';

import { forwardRef, useState } from 'react';

import { Input, type InputProps } from './Form';

export interface PasswordInputProps extends Omit<InputProps, 'type' | 'mono'> {
    /** `aria-label` e `title` do botão do olho (ex.: "Mostrar senha"). O rótulo não muda; o estado vai em `aria-pressed`. */
    rotuloMostrar: string;
}

/**
 * Campo de senha com o botão do olho unido a ele (`.cm-input-group` com `.cm-btn`): o botão mostra e esconde o que foi
 * digitado, sem tirar o foco do lugar. Recebe do `Field` o `id`, o `aria-describedby` e o `aria-invalid`, como o `Input`,
 * e aceita `ref`, que vai para o campo.
 */
export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(function PasswordInput(
    { rotuloMostrar, ...props },
    ref,
) {
    const [visivel, setVisivel] = useState(false);
    return (
        <div className="cm-input-group cr-senha">
            <Input ref={ref} {...props} type={visivel ? 'text' : 'password'} />
            <button
                type="button"
                className="cm-btn cr-senha__olho"
                aria-label={rotuloMostrar}
                title={rotuloMostrar}
                aria-pressed={visivel}
                aria-controls={props.id}
                onClick={() => setVisivel(!visivel)}
            >
                <i className={`bi ${visivel ? 'bi-eye-slash' : 'bi-eye'}`} aria-hidden="true" />
            </button>
        </div>
    );
});
