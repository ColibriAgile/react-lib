// Gerado de src/ por scripts/gerar-js.mjs. Não edite: mude o src e rode `pnpm build:js`.
'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useCallback, useState } from 'react';
import { Button } from './Button.js';
import { ButtonGroup } from './ButtonGroup.js';
export const TEXTOS_PAGINACAO_PADRAO = {
    navegacao: 'Paginação',
    anterior: 'Anterior',
    proxima: 'Próxima',
    pagina: (numero) => `Página ${numero}`,
};
/**
 * Paginação por cursor (`.cr-paginacao`): o número da página à esquerda; Anterior e Próxima num grupo à direita. A
 * listagem dos contratos não dá o total nem salta para a página N, então não há números de página para clicar. Com uma
 * página só (a primeira, sem próxima), não aparece. Vai no `rodape` da `Table` ou abaixo de outra lista.
 */
export function Pagination({ pagina, temProxima, aoAnterior, aoProxima, carregando = false, resumo, textos, }) {
    const t = { ...TEXTOS_PAGINACAO_PADRAO, ...textos };
    if (pagina <= 1 && !temProxima)
        return null;
    return (_jsxs("nav", { className: "cr-paginacao", "aria-label": t.navegacao, "aria-busy": carregando || undefined, children: [_jsxs("span", { className: "cr-paginacao__info", "aria-live": "polite", children: [t.pagina(pagina), resumo && _jsx("span", { className: "cr-paginacao__resumo", children: resumo })] }), _jsxs(ButtonGroup, { children: [_jsx(Button, { variante: "secundario", tamanho: "pequeno", disabled: pagina <= 1 || carregando, onClick: aoAnterior, children: t.anterior }), _jsx(Button, { variante: "secundario", tamanho: "pequeno", disabled: !temProxima || carregando, onClick: aoProxima, children: t.proxima })] })] }));
}
/**
 * Guarda os cursores das páginas já vistas, para o Anterior voltar sem a API ter cursor de volta. O app consulta a API
 * com `cursor` e liga a `Pagination`:
 *
 * ```tsx
 * const paginacao = usePaginacaoPorCursor();
 * // consulta: GET /v1/admin/lojas?cursor=paginacao.cursor
 * <Pagination
 *     pagina={paginacao.pagina}
 *     temProxima={resposta.proximoCursor !== null}
 *     aoAnterior={paginacao.voltar}
 *     aoProxima={() => resposta.proximoCursor && paginacao.avancar(resposta.proximoCursor)}
 * />
 * ```
 */
export function usePaginacaoPorCursor() {
    const [cursores, setCursores] = useState([null]);
    const avancar = useCallback((proximoCursor) => setCursores((atuais) => [...atuais, proximoCursor]), []);
    const voltar = useCallback(() => setCursores((atuais) => (atuais.length > 1 ? atuais.slice(0, -1) : atuais)), []);
    const reiniciar = useCallback(() => setCursores((atuais) => (atuais.length > 1 ? [null] : atuais)), []);
    return { cursor: cursores[cursores.length - 1] ?? null, pagina: cursores.length, avancar, voltar, reiniciar };
}
