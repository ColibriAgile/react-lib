// Gerado de src/ por scripts/gerar-js.mjs. Não edite: mude o src e rode `pnpm build:js`.
'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useRef, useState } from 'react';
import { IconButton } from './IconButton.js';
export const TEXTOS_LINHAS_PADRAO = {
    adicionar: 'Adicionar',
    remover: (posicao) => `Remover a linha ${posicao}`,
};
const ADICIONAR = 'adicionar';
/**
 * Lista de linhas com adicionar e remover, para os arrays dos contratos: os turnos de um dia, as faixas de entrega, as
 * opções de um complemento. Os campos de cada linha vêm do app (`renderizar`); o lib cuida da lista, das chaves
 * estáveis e do foco: a linha nova recebe o foco no primeiro campo, e remover devolve o foco ao adicionar.
 */
export function RepeatableRows({ rotulo, itens, aoMudar, novo, renderizar, maximo = Number.POSITIVE_INFINITY, minimo = 0, vazio, textos, desabilitado = false, }) {
    const t = { ...TEXTOS_LINHAS_PADRAO, ...textos };
    const [chaves, setChaves] = useState(() => ({
        proxima: itens.length,
        lista: itens.map((_, indice) => `linha-${indice}`),
    }));
    const lista = useRef(null);
    const adicionar = useRef(null);
    /** O que recebe o foco depois de renderizar: a linha nova (pela chave) ou o adicionar, depois de remover. */
    const focar = useRef(null);
    // O app trocou a lista por fora (ex.: carregou da API ou copiou de outro dia): as chaves acompanham o tamanho.
    if (chaves.lista.length !== itens.length) {
        const sobra = itens.length - chaves.lista.length;
        setChaves(sobra > 0
            ? {
                proxima: chaves.proxima + sobra,
                lista: [
                    ...chaves.lista,
                    ...Array.from({ length: sobra }, (_, indice) => `linha-${chaves.proxima + indice}`),
                ],
            }
            : { proxima: chaves.proxima, lista: chaves.lista.slice(0, itens.length) });
    }
    useEffect(() => {
        const alvo = focar.current;
        if (!alvo)
            return;
        focar.current = null;
        if (alvo === ADICIONAR) {
            adicionar.current?.focus();
            return;
        }
        lista.current?.querySelector(`[data-linha="${alvo}"] :is(input, select, textarea)`)?.focus();
    });
    function acrescentar() {
        const chave = `linha-${chaves.proxima}`;
        setChaves({ proxima: chaves.proxima + 1, lista: [...chaves.lista, chave] });
        focar.current = chave;
        aoMudar([...itens, novo()]);
    }
    function remover(indice) {
        setChaves({ proxima: chaves.proxima, lista: chaves.lista.filter((_, i) => i !== indice) });
        focar.current = ADICIONAR;
        aoMudar(itens.filter((_, i) => i !== indice));
    }
    function mudar(indice, item) {
        aoMudar(itens.map((atual, i) => (i === indice ? item : atual)));
    }
    return (_jsxs("div", { className: "cr-linhas", children: [itens.length === 0 ? (vazio && _jsx("p", { className: "cr-linhas__vazio", children: vazio })) : (_jsx("ul", { className: "cr-linhas__lista", "aria-label": rotulo, ref: lista, children: itens.map((item, indice) => (_jsxs("li", { className: "cr-linhas__item", "data-linha": chaves.lista[indice], children: [_jsx("div", { className: "cr-linhas__campos", children: renderizar(item, {
                                posicao: indice + 1,
                                mudar: (novoItem) => mudar(indice, novoItem),
                            }) }), _jsx(IconButton, { rotulo: t.remover(indice + 1), icone: "bi-trash", perigo: true, disabled: desabilitado || itens.length <= minimo, onClick: () => remover(indice) })] }, chaves.lista[indice] ?? indice))) })), _jsx("div", { children: _jsxs("button", { ref: adicionar, type: "button", className: "cm-btn cm-btn--sm", disabled: desabilitado || itens.length >= maximo, onClick: acrescentar, children: [_jsx("i", { className: "bi bi-plus-lg", "aria-hidden": "true" }), t.adicionar] }) })] }));
}
