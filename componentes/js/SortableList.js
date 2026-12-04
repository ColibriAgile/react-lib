// Gerado de src/ por scripts/gerar-js.mjs. Não edite: mude o src e rode `pnpm build:js`.
'use client';
import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useRef, useState } from 'react';
import { classes } from './classes.js';
import { IconButton, IconGroup } from './IconButton.js';
export const TEXTOS_ORDENACAO_PADRAO = {
    subir: (nome) => `Subir ${nome}`,
    descer: (nome) => `Descer ${nome}`,
    movido: (nome, posicao, total) => `${nome} na posição ${posicao} de ${total}`,
};
/**
 * Lista reordenável, como a ordem das categorias. Segue o kit: a alça (`.cm-drag-handle`, `bi-grip-vertical`) é o único
 * pegador; a linha arrastada fica apagada (`.is-dragging`) e a de baixo do cursor mostra onde o item cai
 * (`.is-drop-top` / `.is-drop-bottom`). Subir e descer são a alternativa de teclado: o foco fica no botão do item
 * movido, e a posição nova é anunciada ao leitor de tela.
 */
export function SortableList({ rotulo, itens, chave, nome, renderizar = nome, aoMudar, textos, desabilitado = false, }) {
    const t = { ...TEXTOS_ORDENACAO_PADRAO, ...textos };
    const [pegando, setPegando] = useState(null);
    const [arrastando, setArrastando] = useState(null);
    const [alvo, setAlvo] = useState(null);
    const [anuncio, setAnuncio] = useState('');
    const lista = useRef(null);
    const focar = useRef(null);
    useEffect(() => {
        if (!focar.current)
            return;
        const { chave: chaveDoItem, acao } = focar.current;
        focar.current = null;
        const linha = Array.from(lista.current?.children ?? []).find((elemento) => elemento.getAttribute('data-item') === chaveDoItem);
        const preferido = linha?.querySelector(`[data-acao="${acao}"]`);
        const outro = linha?.querySelector(`[data-acao="${acao === 'subir' ? 'descer' : 'subir'}"]`);
        (preferido && !preferido.disabled ? preferido : outro)?.focus();
    });
    function mover(de, para) {
        if (de === para || para < 0 || para >= itens.length)
            return;
        const nova = [...itens];
        const [item] = nova.splice(de, 1);
        if (item === undefined)
            return;
        nova.splice(para, 0, item);
        aoMudar(nova);
        setAnuncio(t.movido(nome(item), para + 1, nova.length));
    }
    function porBotao(indice, acao) {
        const item = itens[indice];
        if (item === undefined)
            return;
        focar.current = { chave: chave(item), acao };
        mover(indice, acao === 'subir' ? indice - 1 : indice + 1);
    }
    function soltar() {
        setPegando(null);
        setArrastando(null);
        setAlvo(null);
    }
    function aoPassar(evento, chaveDoItem) {
        if (!arrastando)
            return;
        evento.preventDefault();
        const caixa = evento.currentTarget.getBoundingClientRect();
        const lado = evento.clientY < caixa.top + caixa.height / 2 ? 'cima' : 'baixo';
        if (alvo?.chave !== chaveDoItem || alvo.lado !== lado)
            setAlvo({ chave: chaveDoItem, lado });
    }
    function aoSoltar(evento, indiceDoAlvo) {
        evento.preventDefault();
        const de = itens.findIndex((item) => chave(item) === arrastando);
        if (de >= 0 && alvo) {
            let para = alvo.lado === 'cima' ? indiceDoAlvo : indiceDoAlvo + 1;
            if (de < para)
                para -= 1;
            mover(de, para);
        }
        soltar();
    }
    return (_jsxs(_Fragment, { children: [_jsx("ul", { className: "cr-ordenavel", "aria-label": rotulo, ref: lista, children: itens.map((item, indice) => {
                    const chaveDoItem = chave(item);
                    const nomeDoItem = nome(item);
                    const sobre = alvo?.chave === chaveDoItem && arrastando !== chaveDoItem ? alvo.lado : null;
                    return (_jsxs("li", { "data-item": chaveDoItem, className: classes('cr-ordenavel__item', arrastando === chaveDoItem && 'is-dragging', sobre === 'cima' && 'is-drop-top', sobre === 'baixo' && 'is-drop-bottom'), draggable: !desabilitado && pegando === chaveDoItem, onDragStart: (evento) => {
                            if (pegando !== chaveDoItem) {
                                evento.preventDefault();
                                return;
                            }
                            evento.dataTransfer?.setData('text/plain', chaveDoItem);
                            if (evento.dataTransfer)
                                evento.dataTransfer.effectAllowed = 'move';
                            setArrastando(chaveDoItem);
                        }, onDragOver: (evento) => aoPassar(evento, chaveDoItem), onDrop: (evento) => aoSoltar(evento, indice), onDragEnd: soltar, children: [_jsx("span", { className: "cm-drag-handle", "aria-hidden": "true", onPointerDown: () => !desabilitado && setPegando(chaveDoItem), onPointerUp: () => setPegando(null), children: _jsx("i", { className: "bi bi-grip-vertical" }) }), _jsx("div", { className: "cr-ordenavel__conteudo", children: renderizar(item) }), _jsxs(IconGroup, { children: [_jsx(IconButton, { rotulo: t.subir(nomeDoItem), icone: "bi-arrow-up", "data-acao": "subir", disabled: desabilitado || indice === 0, onClick: () => porBotao(indice, 'subir') }), _jsx(IconButton, { rotulo: t.descer(nomeDoItem), icone: "bi-arrow-down", "data-acao": "descer", disabled: desabilitado || indice === itens.length - 1, onClick: () => porBotao(indice, 'descer') })] })] }, chaveDoItem));
                }) }), _jsx("span", { className: "cr-oculto", role: "status", children: anuncio })] }));
}
