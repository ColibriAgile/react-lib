import { ButtonGroup } from './ButtonGroup';
import { classes } from './classes';

export interface OpcaoAlternancia<T extends string> {
    valor: T;
    rotulo: string;
}

export interface ToggleGroupProps<T extends string> {
    /** `aria-label` do grupo (ex.: "Abas das configurações da loja"). */
    rotulo: string;
    opcoes: ReadonlyArray<OpcaoAlternancia<T>>;
    valor: T;
    aoMudar: (valor: T) => void;
    className?: string;
}

/**
 * Grupo de alternância (`.cm-btn-group--compact` com `.cm-btn--toggle`): uma opção ativa por vez, em fundo azul-claro,
 * com `aria-pressed`. Serve para trocar de vista ou de aba dentro da página.
 */
export function ToggleGroup<T extends string>({ rotulo, opcoes, valor, aoMudar, className }: ToggleGroupProps<T>) {
    return (
        <ButtonGroup rotulo={rotulo} compacto className={className}>
            {opcoes.map((opcao) => {
                const ativa = opcao.valor === valor;
                return (
                    <button
                        key={opcao.valor}
                        type="button"
                        className={classes('cm-btn', 'cm-btn--toggle', ativa && 'is-active')}
                        aria-pressed={ativa}
                        onClick={() => aoMudar(opcao.valor)}
                    >
                        {opcao.rotulo}
                    </button>
                );
            })}
        </ButtonGroup>
    );
}
