'use client';

import { useEffect, useId, useRef, useSyncExternalStore, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

import { IconButton } from './IconButton';

export interface DrawerProps {
    aberto: boolean;
    titulo: string;
    /** O botão de fechar (×) e o Esc chamam este callback; quem abriu decide fechar. */
    aoFechar: () => void;
    /** `aria-label` e `title` do botão de fechar (ex.: "Fechar"). */
    rotuloFechar: string;
    /** Ações do cabeçalho, ao lado do fechar (ex.: `IconButton`s). */
    acoes?: ReactNode;
    children: ReactNode;
}

const FOCAVEIS = [
    'a[href]',
    'button:not([disabled])',
    'input:not([disabled]):not([type="hidden"])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    '[tabindex]:not([tabindex="-1"])',
].join(',');

/** Tab e Shift+Tab dão a volta dentro do painel; com o foco fora dele, o Tab entra pelo começo (ou pelo fim). */
function prenderFoco(evento: KeyboardEvent, painel: HTMLElement | null) {
    if (!painel) return;
    const focaveis = Array.from(painel.querySelectorAll<HTMLElement>(FOCAVEIS));
    const primeiro = focaveis[0];
    const ultimo = focaveis[focaveis.length - 1];
    if (!primeiro || !ultimo) return;
    const ativo = document.activeElement;
    const dentro = painel.contains(ativo);
    if (evento.shiftKey && (ativo === primeiro || !dentro)) {
        evento.preventDefault();
        ultimo.focus();
    } else if (!evento.shiftKey && (ativo === ultimo || !dentro)) {
        evento.preventDefault();
        primeiro.focus();
    }
}

function semAssinatura() {
    return () => undefined;
}

/**
 * Painel lateral do kit (`.cm-drawer`): desliza da direita, como a lista de notificações. Aberto, o foco vai ao botão
 * de fechar e o Tab não sai do painel; Esc fecha e o foco volta a quem abriu. Fica sempre montado, para a animação de
 * saída acontecer; fechado, é inerte e some do leitor de tela (`aria-hidden`).
 */
export function Drawer({ aberto, titulo, aoFechar, rotuloFechar, acoes, children }: DrawerProps) {
    const idTitulo = useId();
    const painel = useRef<HTMLDivElement>(null);
    const fechar = useRef<HTMLButtonElement>(null);
    const quemAbriu = useRef<Element | null>(null);
    // O painel vai para o `body` (fora do fluxo e de qualquer pai com `transform`), então só existe no cliente.
    const montado = useSyncExternalStore(
        semAssinatura,
        () => true,
        () => false,
    );

    useEffect(() => {
        const elemento = painel.current;
        if (!elemento) return;
        if (aberto) {
            elemento.removeAttribute('inert');
            quemAbriu.current = document.activeElement;
            fechar.current?.focus();
            return;
        }
        // `inert` tira o painel do Tab e da árvore de acessibilidade enquanto fechado.
        elemento.setAttribute('inert', '');
        if (quemAbriu.current && elemento.contains(document.activeElement)) {
            (quemAbriu.current as HTMLElement).focus?.();
        }
        quemAbriu.current = null;
    }, [aberto, montado]);

    useEffect(() => {
        if (!aberto) return;
        const aoTeclar = (evento: KeyboardEvent) => {
            if (evento.key === 'Escape' && !evento.defaultPrevented) {
                evento.stopPropagation();
                aoFechar();
            } else if (evento.key === 'Tab') {
                prenderFoco(evento, painel.current);
            }
        };
        document.addEventListener('keydown', aoTeclar);
        return () => document.removeEventListener('keydown', aoTeclar);
    }, [aberto, aoFechar]);

    if (!montado) return null;

    return createPortal(
        <div
            ref={painel}
            className={`cm-drawer${aberto ? ' is-open' : ''}`}
            role="dialog"
            aria-modal="true"
            aria-labelledby={idTitulo}
            aria-hidden={!aberto}
        >
            <div className="cm-drawer__head">
                <h2 id={idTitulo} className="cr-drawer__titulo">
                    {titulo}
                </h2>
                <div className="cm-icon-group">
                    {acoes}
                    <IconButton
                        ref={fechar}
                        rotulo={rotuloFechar}
                        icone="bi-x-lg"
                        className="cm-drawer__close"
                        onClick={aoFechar}
                    />
                </div>
            </div>
            <div className="cm-drawer__body">{children}</div>
        </div>,
        document.body,
    );
}
