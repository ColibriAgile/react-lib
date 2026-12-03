// Gerado de src/ por scripts/gerar-js.mjs. Não edite: mude o src e rode `pnpm build:js`.
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
function LinkSimples({ href, className, children }) {
    return (_jsx("a", { href: href, className: className, children: children }));
}
/**
 * Cartão de resumo (`.cm-card`): só na página inicial e em resumos de poucos fatos, nunca cartão de métrica. Ícone,
 * título, etiqueta de estado, um valor e no máximo uma linha de apoio.
 */
export function Card({ icone, titulo, etiqueta, valor, unidade, meta, href, link: Link = LinkSimples }) {
    const conteudo = (_jsxs(_Fragment, { children: [_jsxs("div", { className: "cm-card__head", children: [_jsx("i", { className: `bi ${icone} cm-card__icon`, "aria-hidden": "true" }), _jsx("h2", { className: "cm-card__title", children: titulo }), etiqueta, href && _jsx("i", { className: "bi bi-chevron-right cm-card__go", "aria-hidden": "true" })] }), _jsxs("div", { className: typeof valor === 'number' ? 'cm-card__value' : 'cm-card__value cm-card__value--text', children: [valor, unidade && _jsx("small", { children: unidade })] }), meta && _jsx("div", { className: "cm-card__meta", children: meta })] }));
    if (href) {
        return (_jsx(Link, { href: href, className: "cm-card", children: conteudo }));
    }
    return _jsx("div", { className: "cm-card", children: conteudo });
}
/** Grade de cartões (`.cm-cards`). */
export function Cards({ children }) {
    return _jsx("div", { className: "cm-cards", children: children });
}
