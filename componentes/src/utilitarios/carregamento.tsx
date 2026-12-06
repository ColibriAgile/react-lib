'use client';

import { createContext, useCallback, useContext, useMemo, useState, useSyncExternalStore, type ReactNode } from 'react';

/*
 * Carregamento da tela: quantas requisições estão em andamento e se algo deve mostrar o "Carregando". Substitui o
 * `react-promise-tracker` da camada antiga: o rastreador é da própria lib e não depende de pacote externo.
 */

export interface Rastreador {
    /** Marca a promessa como em andamento até ela terminar (com sucesso ou erro) e devolve a mesma promessa. */
    rastrear: <T>(promessa: Promise<T>) => Promise<T>;
    /** Há alguma promessa rastreada ainda em andamento? */
    emAndamento: () => boolean;
    /** Avisa o ouvinte quando passa de "nada em andamento" para "em andamento" e vice-versa. Devolve o cancelamento. */
    assinar: (ouvinte: () => void) => () => void;
}

/** Cria um rastreador isolado (um por teste, ou por área da tela que tenha o próprio carregamento). */
export function criarRastreador(): Rastreador {
    let pendentes = 0;
    const ouvintes = new Set<() => void>();

    function avisar() {
        ouvintes.forEach((ouvinte) => ouvinte());
    }

    function rastrear<T>(promessa: Promise<T>): Promise<T> {
        pendentes += 1;
        if (pendentes === 1) avisar();
        const terminar = () => {
            pendentes -= 1;
            if (pendentes === 0) avisar();
        };
        promessa.then(terminar, terminar);
        return promessa;
    }

    return {
        rastrear,
        emAndamento: () => pendentes > 0,
        assinar: (ouvinte) => {
            ouvintes.add(ouvinte);
            return () => {
                ouvintes.delete(ouvinte);
            };
        },
    };
}

/** Rastreador usado quando ninguém passa outro: o `criarApi` e o `LoadingProvider` se ligam nele sozinhos. */
export const rastreadorPadrao: Rastreador = criarRastreador();

export interface LoadingContextValue {
    /** Há requisição rastreada em andamento ou o carregamento foi ligado à mão. */
    carregando: boolean;
    /** Liga ou desliga o carregamento à mão (soma-se ao das requisições rastreadas). */
    definirCarregando: (valor: boolean) => void;
}

const LoadingContext = createContext<LoadingContextValue>({
    carregando: false,
    definirCarregando: () => {},
});

export interface LoadingProviderProps {
    children: ReactNode;
    /** Rastreador observado. Sem ele, o `rastreadorPadrao`, o mesmo que o `criarApi` usa por padrão. */
    rastreador?: Rastreador;
}

/** Provedor do carregamento da tela. Use `useLoading()` abaixo dele para ler `carregando`. */
export function LoadingProvider({ children, rastreador = rastreadorPadrao }: LoadingProviderProps) {
    const rastreado = useSyncExternalStore(rastreador.assinar, rastreador.emAndamento, () => false);
    const [manual, setManual] = useState(false);
    const definirCarregando = useCallback((valor: boolean) => setManual(valor), []);
    const valor = useMemo(
        () => ({ carregando: rastreado || manual, definirCarregando }),
        [rastreado, manual, definirCarregando],
    );
    return <LoadingContext.Provider value={valor}>{children}</LoadingContext.Provider>;
}

/** Estado do carregamento. Fora de um `LoadingProvider` devolve `carregando: false`. */
export function useLoading(): LoadingContextValue {
    return useContext(LoadingContext);
}
