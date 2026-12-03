// Gerado de src/ por scripts/gerar-js.mjs. Não edite: mude o src e rode `pnpm build:js`.
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useId } from 'react';
import { CopyableCode } from './CopyButton.js';
import { Notice } from './Notice.js';
export const TEXTOS_SEGREDO_PADRAO = {
    aviso: 'Copie agora e guarde num lugar seguro. Por segurança, o segredo não aparece de novo; se perder, gere outro.',
};
function Valor({ rotulo, valor, textosCopiar }) {
    const id = useId();
    return (_jsxs("div", { className: "cm-field", role: "group", "aria-labelledby": id, children: [_jsx("span", { className: "cm-field__label", id: id, children: rotulo }), _jsx(CopyableCode, { valor: valor, umaLinha: true, textos: textosCopiar })] }));
}
/**
 * Segredo que a API mostra uma vez só, na resposta da criação ou da troca (`clientSecret`, `segredo` do webhook): o
 * aviso de que não aparece de novo e cada valor em fonte mono com o botão de copiar, como os códigos de recuperação.
 */
export function OneTimeSecret({ valores, textos, textosCopiar }) {
    const t = { ...TEXTOS_SEGREDO_PADRAO, ...textos };
    return (_jsxs("div", { className: "cr-segredo", children: [_jsx(Notice, { tom: "aviso", bloco: true, children: t.aviso }), valores.map((item) => (_jsx(Valor, { ...item, textosCopiar: textosCopiar }, item.rotulo)))] }));
}
