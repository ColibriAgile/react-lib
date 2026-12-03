// Gerado de src/ por scripts/gerar-js.mjs. Não edite: mude o src e rode `pnpm build:js`.
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
const ICONES = {
    naoEncontrada: 'bi-signpost-split',
    erro: 'bi-exclamation-triangle',
};
function LinkSimples({ href, className, children }) {
    return (_jsx("a", { href: href, className: className, children: children }));
}
/**
 * Página de erro e de endereço inexistente do kit (`.cm-login__card.cm-error`), dentro do `AppShell`: ícone, título,
 * uma frase e o botão de volta ao início. Os textos vêm do app; o título repete o da barra superior.
 */
export function ErrorCard({ tipo, titulo, texto, voltar, link: Link = LinkSimples, nivel = 2 }) {
    const Titulo = nivel === 2 ? 'h2' : 'h3';
    return (_jsxs("div", { className: "cm-panel cm-login__card cm-error", role: "alert", children: [_jsx("i", { className: `bi ${ICONES[tipo]} cm-error__icon`, "aria-hidden": "true" }), _jsx(Titulo, { className: "cm-login__title", children: titulo }), _jsx("p", { className: "cm-login__text", children: texto }), _jsx(Link, { href: voltar.href, className: "cm-btn cm-error__back", children: voltar.rotulo })] }));
}
