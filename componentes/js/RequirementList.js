// Gerado de src/ por scripts/gerar-js.mjs. Não edite: mude o src e rode `pnpm build:js`.
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { classes } from './classes.js';
export const TEXTOS_REQUISITOS_PADRAO = {
    feito: 'Feito:',
    pendente: 'Pendente:',
    resumo: (feitos, total) => `${feitos} de ${total} ${total === 1 ? 'item feito' : 'itens feitos'}`,
};
/**
 * Lista do que já está feito e do que falta: a conferência da loja antes da aprovação, no admin, e o que falta para
 * enviar o cadastro, no portal. Cada item tem o ícone do estado e o estado em texto para o leitor de tela; a ordem é a
 * de quem chama.
 */
export function RequirementList({ itens, rotulo, resumo = false, tomPendente = 'aviso', textos, }) {
    const t = { ...TEXTOS_REQUISITOS_PADRAO, ...textos };
    const feitos = itens.filter((item) => item.ok).length;
    return (_jsxs("div", { className: "cr-requisitos", children: [resumo && _jsx("p", { className: "cr-requisitos__resumo", children: t.resumo(feitos, itens.length) }), _jsx("ul", { className: "cr-requisitos__lista", "aria-label": rotulo, children: itens.map((item) => {
                    const estado = item.ok ? 'is-ok' : tomPendente === 'aviso' ? 'is-aviso' : 'is-pendente';
                    const icone = item.ok
                        ? 'bi-check-circle-fill'
                        : tomPendente === 'aviso'
                            ? 'bi-exclamation-circle-fill'
                            : 'bi-circle';
                    return (_jsxs("li", { className: classes('cr-requisitos__item', estado), children: [_jsx("i", { className: `bi ${icone}`, "aria-hidden": "true" }), _jsxs("span", { className: "cr-requisitos__texto", children: [_jsxs("span", { children: [_jsxs("span", { className: "cr-oculto", children: [item.ok ? t.feito : t.pendente, " "] }), item.rotulo] }), item.detalhe && _jsx("span", { className: "cr-requisitos__detalhe", children: item.detalhe })] })] }, item.chave));
                }) })] }));
}
