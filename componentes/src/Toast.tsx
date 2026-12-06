'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { classes } from './classes';

/** `sucesso`, `aviso`, `erro` e `info`: o estado do que a pessoa acabou de fazer. */
export type TomToast = 'sucesso' | 'aviso' | 'erro' | 'info';

const ICONES: Record<TomToast, string> = {
    sucesso: 'bi-check-circle-fill',
    aviso: 'bi-exclamation-triangle-fill',
    erro: 'bi-x-octagon-fill',
    info: 'bi-info-circle-fill',
};

/** Tempo, em ms, até o toast sumir sozinho. O erro não some: a pessoa precisa ler e fechar. */
const DURACAO_PADRAO = 6000;

export interface TextosToast {
    /** `aria-label` e `title` do botão de fechar. */
    fechar: string;
}

export const TEXTOS_TOAST_PADRAO: TextosToast = { fechar: 'Fechar' };

export interface OpcoesToast {
    /** Linha de apoio, menor, abaixo da mensagem (a causa, ou o código do erro). */
    detalhes?: string;
    /** Ms até sumir sozinho; `null` fica até a pessoa fechar. O padrão é 6 s, e o erro fica até fechar. */
    duracao?: number | null;
}

interface ToastAtivo {
    id: number;
    tom: TomToast;
    mensagem: string;
    detalhes?: string;
    duracao: number | null;
}

export interface UseToast {
    notificar: (tom: TomToast, mensagem: string, opcoes?: OpcoesToast) => number;
    sucesso: (mensagem: string, opcoes?: OpcoesToast) => number;
    aviso: (mensagem: string, opcoes?: OpcoesToast) => number;
    erro: (mensagem: string, opcoes?: OpcoesToast) => number;
    info: (mensagem: string, opcoes?: OpcoesToast) => number;
    /** Fecha um toast pelo número que `notificar` devolveu. */
    fechar: (id: number) => void;
    /** Fecha todos. */
    limpar: () => void;
}

const ToastContexto = createContext<UseToast | null>(null);

/** Os métodos para avisar a pessoa do resultado de uma ação. Só funciona dentro do `ToastProvider`. */
export function useToast(): UseToast {
    const contexto = useContext(ToastContexto);
    if (!contexto) throw new Error('useToast só funciona dentro do ToastProvider.');
    return contexto;
}

interface ToastItemProps {
    toast: ToastAtivo;
    rotuloFechar: string;
    aoFechar: (id: number) => void;
}

function ToastItem({ toast, rotuloFechar, aoFechar }: ToastItemProps) {
    // O tempo para enquanto a pessoa está com o mouse ou o foco no toast: ela ainda está lendo.
    const [pausado, setPausado] = useState(false);
    const { id, duracao } = toast;

    useEffect(() => {
        if (duracao === null || pausado) return;
        const tempo = setTimeout(() => aoFechar(id), duracao);
        return () => clearTimeout(tempo);
    }, [id, duracao, pausado, aoFechar]);

    return (
        <div
            className={classes('cr-toast', `cr-toast--${toast.tom}`)}
            role={toast.tom === 'erro' ? 'alert' : 'status'}
            onMouseEnter={() => setPausado(true)}
            onMouseLeave={() => setPausado(false)}
            onFocus={() => setPausado(true)}
            onBlur={() => setPausado(false)}
        >
            <i className={`bi ${ICONES[toast.tom]}`} aria-hidden="true" />
            <div className="cr-toast__corpo">
                <span className="cr-toast__titulo">{toast.mensagem}</span>
                {toast.detalhes && <span className="cr-toast__detalhes">{toast.detalhes}</span>}
            </div>
            <button
                type="button"
                className="cm-icon-btn"
                title={rotuloFechar}
                aria-label={rotuloFechar}
                onClick={() => aoFechar(id)}
            >
                <i className="bi bi-x-lg" aria-hidden="true" />
            </button>
        </div>
    );
}

export interface ToastProviderProps {
    children: ReactNode;
    textos?: Partial<TextosToast>;
    /** Quantos toasts aparecem ao mesmo tempo; o mais antigo sai para dar lugar ao novo. 4 por padrão. */
    maximo?: number;
}

/**
 * Avisos passageiros no canto superior direito, abaixo da barra superior: ícone pelo estado, mensagem e, se houver,
 * os detalhes. Sucesso, aviso e info somem em 6 s; o erro fica até fechar. O leitor de tela anuncia o erro na hora
 * (`role="alert"`) e os outros com calma (`role="status"`). Coloque uma vez, na raiz do app, e use `useToast()`.
 */
export function ToastProvider({ children, textos, maximo = 4 }: ToastProviderProps) {
    const [toasts, setToasts] = useState<ToastAtivo[]>([]);
    const proximo = useRef(1);
    const t = { ...TEXTOS_TOAST_PADRAO, ...textos };

    const fechar = useCallback((id: number) => setToasts((lista) => lista.filter((toast) => toast.id !== id)), []);
    const limpar = useCallback(() => setToasts([]), []);

    const notificar = useCallback(
        (tom: TomToast, mensagem: string, opcoes: OpcoesToast = {}) => {
            const id = proximo.current++;
            const duracao = opcoes.duracao !== undefined ? opcoes.duracao : tom === 'erro' ? null : DURACAO_PADRAO;
            setToasts((lista) => [...lista, { id, tom, mensagem, detalhes: opcoes.detalhes, duracao }].slice(-maximo));
            return id;
        },
        [maximo],
    );

    const api = useMemo<UseToast>(
        () => ({
            notificar,
            sucesso: (mensagem, opcoes) => notificar('sucesso', mensagem, opcoes),
            aviso: (mensagem, opcoes) => notificar('aviso', mensagem, opcoes),
            erro: (mensagem, opcoes) => notificar('erro', mensagem, opcoes),
            info: (mensagem, opcoes) => notificar('info', mensagem, opcoes),
            fechar,
            limpar,
        }),
        [notificar, fechar, limpar],
    );

    return (
        <ToastContexto.Provider value={api}>
            {children}
            <div className="cr-toast-pilha">
                {toasts.map((toast) => (
                    <ToastItem key={toast.id} toast={toast} rotuloFechar={t.fechar} aoFechar={fechar} />
                ))}
            </div>
        </ToastContexto.Provider>
    );
}
