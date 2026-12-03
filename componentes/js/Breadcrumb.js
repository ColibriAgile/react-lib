// Gerado de src/ por scripts/gerar-js.mjs. Não edite: mude o src e rode `pnpm build:js`.
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
function LinkSimples({ children, ...props }) {
    return _jsx("a", { ...props, children: children });
}
/**
 * Trilha de navegação (`.cr-trilha`): os níveis acima da página, com link, separados por `›`. Serve para voltar da
 * página de dentro (cadastro, detalhe, edição) à lista de onde ela saiu. Na tela estreita, sobra só o nível de cima,
 * como seta de voltar, com o nome dele para o leitor de tela. O kit não tem a peça; o `AppShell` a mostra na barra
 * superior pela prop `trilha`.
 */
export function Breadcrumb({ itens, atual, rotulo = 'Trilha', link: Link = LinkSimples }) {
    if (itens.length === 0 && !atual)
        return null;
    return (_jsx("nav", { className: "cr-trilha", "aria-label": rotulo, children: _jsxs("ol", { className: "cr-trilha__lista", children: [itens.map((item, indice) => {
                    const ultimo = indice === itens.length - 1;
                    return (_jsx("li", { className: "cr-trilha__item", children: _jsxs(Link, { href: item.href, className: "cr-trilha__link", children: [ultimo && _jsx("i", { className: "bi bi-arrow-left cr-trilha__voltar", "aria-hidden": "true" }), _jsx("span", { className: "cr-trilha__texto", children: item.rotulo })] }) }, item.href));
                }), atual && (_jsx("li", { className: "cr-trilha__item", children: _jsx("span", { className: "cr-trilha__atual", "aria-current": "page", children: atual }) }))] }) }));
}
