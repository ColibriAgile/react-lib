'use client';

import { useCallback, useState, type ReactNode } from 'react';

import { Button } from './Button';
import { ButtonGroup } from './ButtonGroup';

export interface TextosPaginacao {
    /** `aria-label` da navegação. */
    navegacao: string;
    anterior: string;
    proxima: string;
    /** Texto da página atual (ex.: "Página 2"). */
    pagina: (numero: number) => string;
}

export const TEXTOS_PAGINACAO_PADRAO: TextosPaginacao = {
    navegacao: 'Paginação',
    anterior: 'Anterior',
    proxima: 'Próxima',
    pagina: (numero) => `Página ${numero}`,
};

export interface PaginationProps {
    /** Página atual, a partir de 1. */
    pagina: number;
    /** A API devolveu `proximoCursor`: há mais itens depois desta página. */
    temProxima: boolean;
    aoAnterior: () => void;
    aoProxima: () => void;
    /** Enquanto a página carrega, os botões ficam desabilitados e a navegação, `aria-busy`. */
    carregando?: boolean;
    /** Ao lado do número da página (ex.: "50 lojas nesta página"). */
    resumo?: ReactNode;
    /** Textos de outro idioma; o que faltar fica em pt-BR. */
    textos?: Partial<TextosPaginacao>;
}

/**
 * Paginação por cursor (`.cr-paginacao`): o número da página à esquerda; Anterior e Próxima num grupo à direita. A
 * listagem dos contratos não dá o total nem salta para a página N, então não há números de página para clicar. Com uma
 * página só (a primeira, sem próxima), não aparece. Vai no `rodape` da `Table` ou abaixo de outra lista.
 */
export function Pagination({
    pagina,
    temProxima,
    aoAnterior,
    aoProxima,
    carregando = false,
    resumo,
    textos,
}: PaginationProps) {
    const t = { ...TEXTOS_PAGINACAO_PADRAO, ...textos };
    if (pagina <= 1 && !temProxima) return null;
    return (
        <nav className="cr-paginacao" aria-label={t.navegacao} aria-busy={carregando || undefined}>
            <span className="cr-paginacao__info" aria-live="polite">
                {t.pagina(pagina)}
                {resumo && <span className="cr-paginacao__resumo">{resumo}</span>}
            </span>
            <ButtonGroup>
                <Button
                    variante="secundario"
                    tamanho="pequeno"
                    disabled={pagina <= 1 || carregando}
                    onClick={aoAnterior}
                >
                    {t.anterior}
                </Button>
                <Button
                    variante="secundario"
                    tamanho="pequeno"
                    disabled={!temProxima || carregando}
                    onClick={aoProxima}
                >
                    {t.proxima}
                </Button>
            </ButtonGroup>
        </nav>
    );
}

export interface PaginacaoPorCursor {
    /** Cursor a mandar na consulta da página atual; `null` na primeira. */
    cursor: string | null;
    /** Página atual, a partir de 1. */
    pagina: number;
    /** Vai à próxima página, com o `proximoCursor` da resposta atual. */
    avancar: (proximoCursor: string) => void;
    /** Volta à página anterior; na primeira, não faz nada. */
    voltar: () => void;
    /** Volta à primeira página: chame quando a busca ou um filtro mudar. */
    reiniciar: () => void;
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
export function usePaginacaoPorCursor(): PaginacaoPorCursor {
    const [cursores, setCursores] = useState<ReadonlyArray<string | null>>([null]);
    const avancar = useCallback((proximoCursor: string) => setCursores((atuais) => [...atuais, proximoCursor]), []);
    const voltar = useCallback(() => setCursores((atuais) => (atuais.length > 1 ? atuais.slice(0, -1) : atuais)), []);
    const reiniciar = useCallback(() => setCursores((atuais) => (atuais.length > 1 ? [null] : atuais)), []);
    return { cursor: cursores[cursores.length - 1] ?? null, pagina: cursores.length, avancar, voltar, reiniciar };
}
