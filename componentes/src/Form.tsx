import {
    forwardRef,
    useId,
    type FormEvent,
    type InputHTMLAttributes,
    type ReactNode,
    type SelectHTMLAttributes,
    type TextareaHTMLAttributes,
} from 'react';

import { ButtonGroup } from './ButtonGroup';
import { classes } from './classes';

export interface FormPanelProps {
    children: ReactNode;
    /** Chamado no envio (Enter num campo ou o botão `type="submit"`), sem recarregar a página. */
    aoEnviar: () => void;
    /** `aria-label` do formulário, quando a seção em volta não o nomeia. */
    rotulo?: string;
}

/** Painel de formulário (`<form class="cm-panel cm-form">`), com o Cancelar e o Salvar no fim (`FormActions`). */
export function FormPanel({ children, aoEnviar, rotulo }: FormPanelProps) {
    function enviar(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        aoEnviar();
    }
    return (
        <form className="cm-panel cm-form" onSubmit={enviar} aria-label={rotulo} noValidate>
            {children}
        </form>
    );
}

/** Rodapé do painel (`.cm-form__actions`): Cancelar e Salvar num grupo, com o principal à direita. */
export function FormActions({ children }: { children: ReactNode }) {
    return (
        <div className="cm-form__actions">
            <ButtonGroup>{children}</ButtonGroup>
        </div>
    );
}

/** Campos lado a lado (`.cm-form-row`), que empilham na tela estreita. */
export function FormRow({ children }: { children: ReactNode }) {
    return <div className="cm-form-row">{children}</div>;
}

export interface FieldsetProps {
    /** A legenda faz o papel de título do grupo de campos. */
    legenda: string;
    children: ReactNode;
}

/** Divisão dentro de um formulário (`.cm-fieldset`), nunca outro título de seção. */
export function Fieldset({ legenda, children }: FieldsetProps) {
    return (
        <fieldset className="cm-fieldset">
            <legend className="cm-section__title">{legenda}</legend>
            {children}
        </fieldset>
    );
}

/** Atributos que o `Field` passa ao controle, para ligar o rótulo, a dica e o erro. */
export interface PropsDoControle {
    id: string;
    'aria-describedby'?: string;
    'aria-invalid'?: true;
    /** Presente quando o campo é `obrigatorio`. */
    'aria-required'?: true;
}

export interface FieldProps {
    /** Rótulo sempre visível (`.cm-field__label`). */
    rotulo: string;
    /** Dica abaixo do controle (`.cm-field__hint`). */
    dica?: ReactNode;
    /** Erro do campo (`.cm-field__error`); marca o controle como inválido. */
    erro?: string;
    /** Marca o controle como inválido sem texto embaixo, quando o erro já está num aviso acima (ex.: credencial recusada). */
    invalido?: boolean;
    /** Campo obrigatório: o rótulo ganha o asterisco (escondido do leitor de tela) e o controle recebe `aria-required`. */
    obrigatorio?: boolean;
    /** Classe extra no `.cm-field` (ex.: `cm-field--nested`). */
    className?: string;
    /** O controle, que recebe `id`, `aria-describedby` e `aria-invalid`. */
    children: (controle: PropsDoControle) => ReactNode;
}

/**
 * Campo do kit (`.cm-field`): rótulo junto do controle, dica e erro associados por `aria-describedby`.
 *
 * ```tsx
 * <Field rotulo="Pedido mínimo" dica="Sem contar a taxa de entrega.">
 *     {(controle) => <InputGroup prefixo="R$"><Input {...controle} inputMode="decimal" /></InputGroup>}
 * </Field>
 * ```
 */
export function Field({ rotulo, dica, erro, invalido = false, obrigatorio = false, className, children }: FieldProps) {
    const id = useId();
    const idDica = dica ? `${id}-dica` : undefined;
    const idErro = erro ? `${id}-erro` : undefined;
    const descricao = [idErro, idDica].filter(Boolean).join(' ') || undefined;
    const controle: PropsDoControle = { id, 'aria-describedby': descricao };
    if (erro || invalido) controle['aria-invalid'] = true;
    if (obrigatorio) controle['aria-required'] = true;
    return (
        <div className={classes('cm-field', (erro || invalido) && 'is-invalid', className)}>
            <label className="cm-field__label" htmlFor={id}>
                {rotulo}
                {obrigatorio && <span aria-hidden="true"> *</span>}
            </label>
            {children(controle)}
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

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
    /** Números, códigos e horários em fonte mono (`.cm-mono`). */
    mono?: boolean;
}

/** Campo de texto do kit (`.cm-input`, 32 px). Aceita `ref`, para o app pôr o foco no campo. */
export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
    { mono = false, className, ...props },
    ref,
) {
    return <input ref={ref} className={classes('cm-input', mono && 'cm-mono', className)} {...props} />;
});

/** Lista de opções com o visual do campo (`<select class="cm-input">`). Aceita `ref`. */
export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(function Select(
    { className, ...props },
    ref,
) {
    return <select ref={ref} className={classes('cm-input', className)} {...props} />;
});

/** Texto longo com o visual do campo (`<textarea class="cm-input">`). Aceita `ref`, para o app pôr o foco no campo. */
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(function Textarea(
    { className, ...props },
    ref,
) {
    return <textarea ref={ref} className={classes('cm-input', className)} {...props} />;
});

export interface InputGroupProps {
    children: ReactNode;
    /** Antes do campo (ex.: "R$"). */
    prefixo?: ReactNode;
    /** Depois do campo (ex.: "min", "segundos"). */
    sufixo?: ReactNode;
}

/** Campo unido a prefixo ou sufixo (`.cm-input-group` com `.cm-input-addon`); o foco contorna o conjunto. */
export function InputGroup({ children, prefixo, sufixo }: InputGroupProps) {
    return (
        <div className="cm-input-group">
            {prefixo && <span className="cm-input-addon">{prefixo}</span>}
            {children}
            {sufixo && <span className="cm-input-addon">{sufixo}</span>}
        </div>
    );
}

export interface SearchInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'aria-label'> {
    /** `aria-label` da busca, que não tem rótulo visível. */
    rotulo: string;
}

/** Busca da barra de ferramentas (`.cm-search`). Aceita `ref`, que vai para o campo. */
export const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(function SearchInput(
    { rotulo, ...props },
    ref,
) {
    return (
        <label className="cm-search">
            <i className="bi bi-search" aria-hidden="true" />
            <input ref={ref} type="search" aria-label={rotulo} {...props} />
        </label>
    );
});

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
    rotulo: ReactNode;
    /** Opção que depende de outra (`.cm-check--nested`): recuada e apagada quando desabilitada. */
    aninhada?: boolean;
}

/** Caixa de seleção do kit (`.cm-check`). Aceita `ref`, que vai para a caixa. */
export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
    { rotulo, aninhada = false, className, ...props },
    ref,
) {
    return (
        <label className={classes('cm-check', aninhada && 'cm-check--nested', className)}>
            <input ref={ref} type="checkbox" {...props} />
            <span>{rotulo}</span>
        </label>
    );
});

/** Lista de caixas de seleção, uma por linha (`.cm-check-list`). */
export function CheckList({ children }: { children: ReactNode }) {
    return <div className="cm-check-list">{children}</div>;
}

export interface OpcaoEscolha<T extends string> {
    valor: T;
    titulo: string;
    descricao?: string;
}

export interface ChoicesProps<T extends string> {
    /** `aria-label` do grupo de opções. */
    rotulo: string;
    opcoes: ReadonlyArray<OpcaoEscolha<T>>;
    valor: T;
    aoMudar: (valor: T) => void;
    /** `name` dos rádios; gerado quando não vem. */
    nome?: string;
}

/** Opções exclusivas com descrição (`.cm-choices` / `.cm-choice`), lado a lado, com a escolhida em azul-claro. */
export function Choices<T extends string>({ rotulo, opcoes, valor, aoMudar, nome }: ChoicesProps<T>) {
    const nomeGerado = useId();
    return (
        <div className="cm-choices" role="radiogroup" aria-label={rotulo}>
            {opcoes.map((opcao) => {
                const escolhida = opcao.valor === valor;
                return (
                    <label key={opcao.valor} className={classes('cm-choice', escolhida && 'is-active')}>
                        <input
                            type="radio"
                            name={nome ?? nomeGerado}
                            value={opcao.valor}
                            checked={escolhida}
                            onChange={() => aoMudar(opcao.valor)}
                        />
                        <span className="cm-choice__body">
                            <strong>{opcao.titulo}</strong>
                            {opcao.descricao && <span>{opcao.descricao}</span>}
                        </span>
                    </label>
                );
            })}
        </div>
    );
}
