import { forwardRef, useId, useState, type ChangeEvent, type InputHTMLAttributes, type ReactNode } from 'react';

import { classes } from './classes';

export interface SwitchProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'role' | 'children'> {
    /** Nome acessível da chave (`aria-label`), quando não há um rótulo visível apontado por `aria-labelledby`. */
    rotulo?: string;
    /** Texto ao lado com a chave ligada. Padrão: "Sim". */
    ligado?: ReactNode;
    /** Texto ao lado com a chave desligada. Padrão: "Não". */
    desligado?: ReactNode;
}

/**
 * Chave liga/desliga do kit (`.cm-switch`): `input[type="checkbox"]` com `role="switch"` e o estado escrito ao
 * lado ("Sim"/"Não", ou o par do contexto). O texto leva `aria-hidden`: o estado já é anunciado pelo `role`.
 * Dê sempre um nome: `rotulo` (`aria-label`) ou `aria-labelledby`. Aceita `ref`, que vai para o `input`.
 *
 * Controlada (`checked` + `onChange`) ou não (`defaultChecked`); o texto ao lado acompanha nos dois casos.
 * Use para ligar ou desligar um recurso; para escolher um item de uma lista, use `Checkbox`.
 */
export const Switch = forwardRef<HTMLInputElement, SwitchProps>(function Switch(
    { rotulo, ligado = 'Sim', desligado = 'Não', className, checked, defaultChecked, onChange, ...props },
    ref,
) {
    const [interno, setInterno] = useState(Boolean(defaultChecked));
    const ativa = checked === undefined ? interno : checked;

    function mudou(evento: ChangeEvent<HTMLInputElement>) {
        if (checked === undefined) setInterno(evento.target.checked);
        onChange?.(evento);
    }

    return (
        <label className={classes('cm-switch', className)}>
            <input
                ref={ref}
                type="checkbox"
                role="switch"
                aria-checked={ativa}
                aria-label={rotulo}
                checked={ativa}
                onChange={mudou}
                {...props}
            />
            <span aria-hidden="true">{ativa ? ligado : desligado}</span>
        </label>
    );
});

export interface SwitchFieldProps extends SwitchProps {
    /** Rótulo do campo, acima da chave (`.cm-field__label`); é também o nome acessível da chave. */
    rotulo: string;
    /** Dica abaixo da chave (`.cm-field__hint`), associada por `aria-describedby`. */
    dica?: ReactNode;
    /** Campo que depende de outro (`.cm-field--nested`): recuado; desabilite a chave quando o pai estiver desligado. */
    aninhada?: boolean;
}

/** Chave num formulário (`.cm-field`): rótulo acima, chave com o estado ao lado e dica opcional. */
export const SwitchField = forwardRef<HTMLInputElement, SwitchFieldProps>(function SwitchField(
    { rotulo, dica, aninhada = false, id, ...props },
    ref,
) {
    const gerado = useId();
    const base = id ?? gerado;
    const idRotulo = `${base}-rotulo`;
    const idDica = dica ? `${base}-dica` : undefined;
    return (
        <div className={classes('cm-field', aninhada && 'cm-field--nested')}>
            <span className="cm-field__label" id={idRotulo}>
                {rotulo}
            </span>
            <Switch ref={ref} id={id} {...props} aria-labelledby={idRotulo} aria-describedby={idDica} />
            {dica && (
                <span className="cm-field__hint" id={idDica}>
                    {dica}
                </span>
            )}
        </div>
    );
});
