import { useId, type ReactNode } from 'react';

import { classes } from './classes';
import { Checkbox, CheckList } from './Form';

export interface OpcaoDoGrupo<T extends string> {
    valor: T;
    rotulo: string;
    /** Linha menor abaixo do rótulo; só na variante `lista`. */
    descricao?: string;
    desabilitada?: boolean;
}

export interface CheckboxGroupProps<T extends string> {
    /** Rótulo do grupo, sempre visível (`.cm-field__label`), que nomeia o `role="group"`. */
    rotulo: string;
    opcoes: ReadonlyArray<OpcaoDoGrupo<T>>;
    /** Os valores marcados, como o array do contrato (ex.: `escopos`, `eventos`, `bandeiras`). */
    valores: readonly T[];
    /** Recebe os marcados na ordem das opções, sem repetir. */
    aoMudar: (valores: T[]) => void;
    dica?: ReactNode;
    erro?: string;
    /**
     * `lista` (padrão): uma caixa de seleção por linha (`.cm-check-list`), para opções com descrição. `alternancia`:
     * grupo de alternância (`.cm-toggles`), que o kit pede para escolhas múltiplas curtas e relacionadas, como os dias
     * da semana ou as bandeiras.
     */
    variante?: 'lista' | 'alternancia';
    desabilitado?: boolean;
}

/**
 * Várias opções marcáveis com um rótulo só, como um campo: as formas de pagamento e as bandeiras, os escopos de um
 * sistema conectado e os eventos de um webhook. A dica e o erro ficam associados ao grupo por `aria-describedby`.
 */
export function CheckboxGroup<T extends string>({
    rotulo,
    opcoes,
    valores,
    aoMudar,
    dica,
    erro,
    variante = 'lista',
    desabilitado = false,
}: CheckboxGroupProps<T>) {
    const id = useId();
    const idDica = dica ? `${id}-dica` : undefined;
    const idErro = erro ? `${id}-erro` : undefined;
    const descricao = [idErro, idDica].filter(Boolean).join(' ') || undefined;

    function alternar(valor: T, marcar: boolean) {
        aoMudar(
            opcoes
                .filter((opcao) => (opcao.valor === valor ? marcar : valores.includes(opcao.valor)))
                .map((opcao) => opcao.valor),
        );
    }

    return (
        <div
            className={classes('cm-field', erro && 'is-invalid')}
            role="group"
            aria-labelledby={`${id}-rotulo`}
            aria-describedby={descricao}
        >
            <span className="cm-field__label" id={`${id}-rotulo`}>
                {rotulo}
            </span>
            {variante === 'lista' ? (
                <CheckList>
                    {opcoes.map((opcao) => (
                        <Checkbox
                            key={opcao.valor}
                            rotulo={
                                opcao.descricao ? (
                                    <>
                                        {opcao.rotulo}
                                        <span className="cr-opcao__descricao">{opcao.descricao}</span>
                                    </>
                                ) : (
                                    opcao.rotulo
                                )
                            }
                            checked={valores.includes(opcao.valor)}
                            disabled={desabilitado || opcao.desabilitada}
                            onChange={(evento) => alternar(opcao.valor, evento.target.checked)}
                        />
                    ))}
                </CheckList>
            ) : (
                <div className="cm-btn-group cm-btn-group--compact cm-toggles cr-alternancia">
                    {opcoes.map((opcao) => (
                        <label key={opcao.valor} className="cm-btn cm-toggle">
                            <input
                                type="checkbox"
                                className="cm-toggle__input"
                                checked={valores.includes(opcao.valor)}
                                disabled={desabilitado || opcao.desabilitada}
                                onChange={(evento) => alternar(opcao.valor, evento.target.checked)}
                            />
                            {opcao.rotulo}
                        </label>
                    ))}
                </div>
            )}
            {dica && (
                <span className="cm-field__hint" id={idDica}>
                    {dica}
                </span>
            )}
            {erro && (
                <div className="cm-field__error" id={idErro}>
                    <span>{erro}</span>
                </div>
            )}
        </div>
    );
}
