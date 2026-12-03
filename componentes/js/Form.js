// Gerado de src/ por scripts/gerar-js.mjs. Não edite: mude o src e rode `pnpm build:js`.
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef, useId, } from 'react';
import { ButtonGroup } from './ButtonGroup.js';
import { classes } from './classes.js';
/** Painel de formulário (`<form class="cm-panel cm-form">`), com o Cancelar e o Salvar no fim (`FormActions`). */
export function FormPanel({ children, aoEnviar, rotulo }) {
    function enviar(evento) {
        evento.preventDefault();
        aoEnviar();
    }
    return (_jsx("form", { className: "cm-panel cm-form", onSubmit: enviar, "aria-label": rotulo, noValidate: true, children: children }));
}
/** Rodapé do painel (`.cm-form__actions`): Cancelar e Salvar num grupo, com o principal à direita. */
export function FormActions({ children }) {
    return (_jsx("div", { className: "cm-form__actions", children: _jsx(ButtonGroup, { children: children }) }));
}
/** Campos lado a lado (`.cm-form-row`), que empilham na tela estreita. */
export function FormRow({ children }) {
    return _jsx("div", { className: "cm-form-row", children: children });
}
/** Divisão dentro de um formulário (`.cm-fieldset`), nunca outro título de seção. */
export function Fieldset({ legenda, children }) {
    return (_jsxs("fieldset", { className: "cm-fieldset", children: [_jsx("legend", { className: "cm-section__title", children: legenda }), children] }));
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
export function Field({ rotulo, dica, erro, invalido = false, children }) {
    const id = useId();
    const idDica = dica ? `${id}-dica` : undefined;
    const idErro = erro ? `${id}-erro` : undefined;
    const descricao = [idErro, idDica].filter(Boolean).join(' ') || undefined;
    const controle = { id, 'aria-describedby': descricao };
    if (erro || invalido)
        controle['aria-invalid'] = true;
    return (_jsxs("div", { className: classes('cm-field', (erro || invalido) && 'is-invalid'), children: [_jsx("label", { className: "cm-field__label", htmlFor: id, children: rotulo }), children(controle), dica && (_jsx("span", { className: "cm-field__hint", id: idDica, children: dica })), erro && (_jsx("div", { className: "cm-field__error", id: idErro, children: _jsx("span", { children: erro }) }))] }));
}
/** Campo de texto do kit (`.cm-input`, 32 px). Aceita `ref`, para o app pôr o foco no campo. */
export const Input = forwardRef(function Input({ mono = false, className, ...props }, ref) {
    return _jsx("input", { ref: ref, className: classes('cm-input', mono && 'cm-mono', className), ...props });
});
/** Lista de opções com o visual do campo (`<select class="cm-input">`). Aceita `ref`. */
export const Select = forwardRef(function Select({ className, ...props }, ref) {
    return _jsx("select", { ref: ref, className: classes('cm-input', className), ...props });
});
/** Texto longo com o visual do campo (`<textarea class="cm-input">`). Aceita `ref`, para o app pôr o foco no campo. */
export const Textarea = forwardRef(function Textarea({ className, ...props }, ref) {
    return _jsx("textarea", { ref: ref, className: classes('cm-input', className), ...props });
});
/** Campo unido a prefixo ou sufixo (`.cm-input-group` com `.cm-input-addon`); o foco contorna o conjunto. */
export function InputGroup({ children, prefixo, sufixo }) {
    return (_jsxs("div", { className: "cm-input-group", children: [prefixo && _jsx("span", { className: "cm-input-addon", children: prefixo }), children, sufixo && _jsx("span", { className: "cm-input-addon", children: sufixo })] }));
}
/** Busca da barra de ferramentas (`.cm-search`). Aceita `ref`, que vai para o campo. */
export const SearchInput = forwardRef(function SearchInput({ rotulo, ...props }, ref) {
    return (_jsxs("label", { className: "cm-search", children: [_jsx("i", { className: "bi bi-search", "aria-hidden": "true" }), _jsx("input", { ref: ref, type: "search", "aria-label": rotulo, ...props })] }));
});
/** Caixa de seleção do kit (`.cm-check`). Aceita `ref`, que vai para a caixa. */
export const Checkbox = forwardRef(function Checkbox({ rotulo, aninhada = false, className, ...props }, ref) {
    return (_jsxs("label", { className: classes('cm-check', aninhada && 'cm-check--nested', className), children: [_jsx("input", { ref: ref, type: "checkbox", ...props }), _jsx("span", { children: rotulo })] }));
});
/** Lista de caixas de seleção, uma por linha (`.cm-check-list`). */
export function CheckList({ children }) {
    return _jsx("div", { className: "cm-check-list", children: children });
}
/** Opções exclusivas com descrição (`.cm-choices` / `.cm-choice`), lado a lado, com a escolhida em azul-claro. */
export function Choices({ rotulo, opcoes, valor, aoMudar, nome }) {
    const nomeGerado = useId();
    return (_jsx("div", { className: "cm-choices", role: "radiogroup", "aria-label": rotulo, children: opcoes.map((opcao) => {
            const escolhida = opcao.valor === valor;
            return (_jsxs("label", { className: classes('cm-choice', escolhida && 'is-active'), children: [_jsx("input", { type: "radio", name: nome ?? nomeGerado, value: opcao.valor, checked: escolhida, onChange: () => aoMudar(opcao.valor) }), _jsxs("span", { className: "cm-choice__body", children: [_jsx("strong", { children: opcao.titulo }), opcao.descricao && _jsx("span", { children: opcao.descricao })] })] }, opcao.valor));
        }) }));
}
