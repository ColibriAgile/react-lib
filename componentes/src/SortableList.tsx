'use client';

import { useEffect, useRef, useState, type DragEvent, type ReactNode } from 'react';

import { classes } from './classes';
import { IconButton, IconGroup } from './IconButton';

export interface TextosOrdenacao {
    subir: (nome: string) => string;
    descer: (nome: string) => string;
    /** Anunciado ao leitor de tela depois de mover. */
    movido: (nome: string, posicao: number, total: number) => string;
}

export const TEXTOS_ORDENACAO_PADRAO: TextosOrdenacao = {
    subir: (nome) => `Subir ${nome}`,
    descer: (nome) => `Descer ${nome}`,
    movido: (nome, posicao, total) => `${nome} na posição ${posicao} de ${total}`,
};

export interface SortableListProps<T> {
    /** `aria-label` da lista (ex.: "Ordem das categorias"). */
    rotulo: string;
    itens: readonly T[];
    /** Identificador estável do item (ex.: o `id` da categoria). */
    chave: (item: T) => string;
    /** Nome do item nos rótulos dos botões e no anúncio (ex.: "Pizzas"). */
    nome: (item: T) => string;
    /** O conteúdo da linha; o nome, por padrão. */
    renderizar?: (item: T) => ReactNode;
    /** Recebe a lista na ordem nova, a cada movimento (ex.: para `PUT /categorias/ordem`). */
    aoMudar: (itens: T[]) => void;
    textos?: Partial<TextosOrdenacao>;
    desabilitado?: boolean;
}

type Lado = 'cima' | 'baixo';

/**
 * Lista reordenável, como a ordem das categorias. Segue o kit: a alça (`.cm-drag-handle`, `bi-grip-vertical`) é o único
 * pegador; a linha arrastada fica apagada (`.is-dragging`) e a de baixo do cursor mostra onde o item cai
 * (`.is-drop-top` / `.is-drop-bottom`). Subir e descer são a alternativa de teclado: o foco fica no botão do item
 * movido, e a posição nova é anunciada ao leitor de tela.
 */
export function SortableList<T>({
    rotulo,
    itens,
    chave,
    nome,
    renderizar = nome,
    aoMudar,
    textos,
    desabilitado = false,
}: SortableListProps<T>) {
    const t = { ...TEXTOS_ORDENACAO_PADRAO, ...textos };
    const [pegando, setPegando] = useState<string | null>(null);
    const [arrastando, setArrastando] = useState<string | null>(null);
    const [alvo, setAlvo] = useState<{ chave: string; lado: Lado } | null>(null);
    const [anuncio, setAnuncio] = useState('');
    const lista = useRef<HTMLUListElement>(null);
    const focar = useRef<{ chave: string; acao: 'subir' | 'descer' } | null>(null);

    useEffect(() => {
        if (!focar.current) return;
        const { chave: chaveDoItem, acao } = focar.current;
        focar.current = null;
        const linha = Array.from(lista.current?.children ?? []).find(
            (elemento) => elemento.getAttribute('data-item') === chaveDoItem,
        );
        const preferido = linha?.querySelector<HTMLButtonElement>(`[data-acao="${acao}"]`);
        const outro = linha?.querySelector<HTMLButtonElement>(`[data-acao="${acao === 'subir' ? 'descer' : 'subir'}"]`);
        (preferido && !preferido.disabled ? preferido : outro)?.focus();
    });

    function mover(de: number, para: number) {
        if (de === para || para < 0 || para >= itens.length) return;
        const nova = [...itens];
        const [item] = nova.splice(de, 1);
        if (item === undefined) return;
        nova.splice(para, 0, item);
        aoMudar(nova);
        setAnuncio(t.movido(nome(item), para + 1, nova.length));
    }

    function porBotao(indice: number, acao: 'subir' | 'descer') {
        const item = itens[indice];
        if (item === undefined) return;
        focar.current = { chave: chave(item), acao };
        mover(indice, acao === 'subir' ? indice - 1 : indice + 1);
    }

    function soltar() {
        setPegando(null);
        setArrastando(null);
        setAlvo(null);
    }

    function aoPassar(evento: DragEvent<HTMLLIElement>, chaveDoItem: string) {
        if (!arrastando) return;
        evento.preventDefault();
        const caixa = evento.currentTarget.getBoundingClientRect();
        const lado: Lado = evento.clientY < caixa.top + caixa.height / 2 ? 'cima' : 'baixo';
        if (alvo?.chave !== chaveDoItem || alvo.lado !== lado) setAlvo({ chave: chaveDoItem, lado });
    }

    function aoSoltar(evento: DragEvent<HTMLLIElement>, indiceDoAlvo: number) {
        evento.preventDefault();
        const de = itens.findIndex((item) => chave(item) === arrastando);
        if (de >= 0 && alvo) {
            let para = alvo.lado === 'cima' ? indiceDoAlvo : indiceDoAlvo + 1;
            if (de < para) para -= 1;
            mover(de, para);
        }
        soltar();
    }

    return (
        <>
            <ul className="cr-ordenavel" aria-label={rotulo} ref={lista}>
                {itens.map((item, indice) => {
                    const chaveDoItem = chave(item);
                    const nomeDoItem = nome(item);
                    const sobre = alvo?.chave === chaveDoItem && arrastando !== chaveDoItem ? alvo.lado : null;
                    return (
                        <li
                            key={chaveDoItem}
                            data-item={chaveDoItem}
                            className={classes(
                                'cr-ordenavel__item',
                                arrastando === chaveDoItem && 'is-dragging',
                                sobre === 'cima' && 'is-drop-top',
                                sobre === 'baixo' && 'is-drop-bottom',
                            )}
                            draggable={!desabilitado && pegando === chaveDoItem}
                            onDragStart={(evento) => {
                                if (pegando !== chaveDoItem) {
                                    evento.preventDefault();
                                    return;
                                }
                                evento.dataTransfer?.setData('text/plain', chaveDoItem);
                                if (evento.dataTransfer) evento.dataTransfer.effectAllowed = 'move';
                                setArrastando(chaveDoItem);
                            }}
                            onDragOver={(evento) => aoPassar(evento, chaveDoItem)}
                            onDrop={(evento) => aoSoltar(evento, indice)}
                            onDragEnd={soltar}
                        >
                            <span
                                className="cm-drag-handle"
                                aria-hidden="true"
                                onPointerDown={() => !desabilitado && setPegando(chaveDoItem)}
                                onPointerUp={() => setPegando(null)}
                            >
                                <i className="bi bi-grip-vertical" />
                            </span>
                            <div className="cr-ordenavel__conteudo">{renderizar(item)}</div>
                            <IconGroup>
                                <IconButton
                                    rotulo={t.subir(nomeDoItem)}
                                    icone="bi-arrow-up"
                                    data-acao="subir"
                                    disabled={desabilitado || indice === 0}
                                    onClick={() => porBotao(indice, 'subir')}
                                />
                                <IconButton
                                    rotulo={t.descer(nomeDoItem)}
                                    icone="bi-arrow-down"
                                    data-acao="descer"
                                    disabled={desabilitado || indice === itens.length - 1}
                                    onClick={() => porBotao(indice, 'descer')}
                                />
                            </IconGroup>
                        </li>
                    );
                })}
            </ul>
            <span className="cr-oculto" role="status">
                {anuncio}
            </span>
        </>
    );
}
