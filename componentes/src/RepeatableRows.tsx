'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

import { IconButton } from './IconButton';

export interface TextosLinhas {
    /** Botão que acrescenta uma linha (ex.: "Adicionar turno", "Adicionar faixa"). */
    adicionar: string;
    /** `aria-label` e `title` do remover de cada linha, com a posição (1, 2, 3…). */
    remover: (posicao: number) => string;
}

export const TEXTOS_LINHAS_PADRAO: TextosLinhas = {
    adicionar: 'Adicionar',
    remover: (posicao) => `Remover a linha ${posicao}`,
};

export interface ContextoDaLinha<T> {
    /** Posição da linha, a partir de 1, para os rótulos dos campos (ex.: "Início do 2º turno"). */
    posicao: number;
    /** Troca o item desta linha. */
    mudar: (item: T) => void;
}

export interface RepeatableRowsProps<T> {
    /** `aria-label` da lista (ex.: "Turnos de segunda-feira"). */
    rotulo: string;
    itens: readonly T[];
    aoMudar: (itens: T[]) => void;
    /** O item de uma linha nova (ex.: `() => ({ inicio: '', fim: '' })`). */
    novo: () => T;
    /** Os campos da linha. Sem rótulo visível em cada linha, cada campo leva um `aria-label` com a posição. */
    renderizar: (item: T, contexto: ContextoDaLinha<T>) => ReactNode;
    /** Limite de linhas do contrato (ex.: 4 turnos, 10 faixas); no limite, o adicionar fica desabilitado. */
    maximo?: number;
    /** Abaixo disso o remover fica desabilitado (ex.: 1 para a faixa obrigatória). */
    minimo?: number;
    /** O que aparece no lugar da lista vazia (ex.: "Fechado"). */
    vazio?: ReactNode;
    textos?: Partial<TextosLinhas>;
    desabilitado?: boolean;
}

const ADICIONAR = 'adicionar';

interface Chaves {
    proxima: number;
    lista: string[];
}

/**
 * Lista de linhas com adicionar e remover, para os arrays dos contratos: os turnos de um dia, as faixas de entrega, as
 * opções de um complemento. Os campos de cada linha vêm do app (`renderizar`); o lib cuida da lista, das chaves
 * estáveis e do foco: a linha nova recebe o foco no primeiro campo, e remover devolve o foco ao adicionar.
 */
export function RepeatableRows<T>({
    rotulo,
    itens,
    aoMudar,
    novo,
    renderizar,
    maximo = Number.POSITIVE_INFINITY,
    minimo = 0,
    vazio,
    textos,
    desabilitado = false,
}: RepeatableRowsProps<T>) {
    const t = { ...TEXTOS_LINHAS_PADRAO, ...textos };
    const [chaves, setChaves] = useState<Chaves>(() => ({
        proxima: itens.length,
        lista: itens.map((_, indice) => `linha-${indice}`),
    }));
    const lista = useRef<HTMLUListElement>(null);
    const adicionar = useRef<HTMLButtonElement>(null);
    /** O que recebe o foco depois de renderizar: a linha nova (pela chave) ou o adicionar, depois de remover. */
    const focar = useRef<string | null>(null);

    // O app trocou a lista por fora (ex.: carregou da API ou copiou de outro dia): as chaves acompanham o tamanho.
    if (chaves.lista.length !== itens.length) {
        const sobra = itens.length - chaves.lista.length;
        setChaves(
            sobra > 0
                ? {
                      proxima: chaves.proxima + sobra,
                      lista: [
                          ...chaves.lista,
                          ...Array.from({ length: sobra }, (_, indice) => `linha-${chaves.proxima + indice}`),
                      ],
                  }
                : { proxima: chaves.proxima, lista: chaves.lista.slice(0, itens.length) },
        );
    }

    useEffect(() => {
        const alvo = focar.current;
        if (!alvo) return;
        focar.current = null;
        if (alvo === ADICIONAR) {
            adicionar.current?.focus();
            return;
        }
        lista.current?.querySelector<HTMLElement>(`[data-linha="${alvo}"] :is(input, select, textarea)`)?.focus();
    });

    function acrescentar() {
        const chave = `linha-${chaves.proxima}`;
        setChaves({ proxima: chaves.proxima + 1, lista: [...chaves.lista, chave] });
        focar.current = chave;
        aoMudar([...itens, novo()]);
    }

    function remover(indice: number) {
        setChaves({ proxima: chaves.proxima, lista: chaves.lista.filter((_, i) => i !== indice) });
        focar.current = ADICIONAR;
        aoMudar(itens.filter((_, i) => i !== indice));
    }

    function mudar(indice: number, item: T) {
        aoMudar(itens.map((atual, i) => (i === indice ? item : atual)));
    }

    return (
        <div className="cr-linhas">
            {itens.length === 0 ? (
                vazio && <p className="cr-linhas__vazio">{vazio}</p>
            ) : (
                <ul className="cr-linhas__lista" aria-label={rotulo} ref={lista}>
                    {itens.map((item, indice) => (
                        <li
                            key={chaves.lista[indice] ?? indice}
                            className="cr-linhas__item"
                            data-linha={chaves.lista[indice]}
                        >
                            <div className="cr-linhas__campos">
                                {renderizar(item, {
                                    posicao: indice + 1,
                                    mudar: (novoItem) => mudar(indice, novoItem),
                                })}
                            </div>
                            <IconButton
                                rotulo={t.remover(indice + 1)}
                                icone="bi-trash"
                                perigo
                                disabled={desabilitado || itens.length <= minimo}
                                onClick={() => remover(indice)}
                            />
                        </li>
                    ))}
                </ul>
            )}
            <div>
                <button
                    ref={adicionar}
                    type="button"
                    className="cm-btn cm-btn--sm"
                    disabled={desabilitado || itens.length >= maximo}
                    onClick={acrescentar}
                >
                    <i className="bi bi-plus-lg" aria-hidden="true" />
                    {t.adicionar}
                </button>
            </div>
        </div>
    );
}
