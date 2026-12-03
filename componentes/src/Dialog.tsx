'use client';

import { useEffect, useId, useRef, type FormEvent, type ReactNode, type SyntheticEvent } from 'react';

import { Button } from './Button';
import { classes } from './classes';
import { Notice } from './Notice';

/** Largura do diálogo: `pequena` (420 px, confirmação), `media` (560 px, o padrão) e `grande` (760 px, formulário largo). */
export type LarguraDialogo = 'pequena' | 'media' | 'grande';

export interface DialogProps {
    aberto: boolean;
    titulo: string;
    /** Fechar (×), Esc e o botão de cancelar chamam este callback; quem abriu decide fechar. */
    aoFechar: () => void;
    /** `aria-label` do botão de fechar (ex.: "Fechar"). */
    rotuloFechar: string;
    children: ReactNode;
    /**
     * Rodapé (`.cm-dialog__foot`), que agrupa os botões sozinho: Cancelar e o principal à direita, com
     * `type="submit"` quando há `aoEnviar`. A ação destrutiva secundária vai à esquerda, com `className="cm-dialog__aside"`.
     */
    rodape?: ReactNode;
    /** Com campos no corpo: o diálogo vira um formulário, e Enter em qualquer campo aciona o principal. */
    aoEnviar?: () => void;
    /** Na tela estreita, o diálogo ocupa a largura toda menos 16 px de cada lado. */
    largura?: LarguraDialogo;
}

const FOCO_INICIAL = [
    '[data-foco-inicial]',
    '.cm-dialog__body input:not([disabled]):not([type="hidden"])',
    '.cm-dialog__body select:not([disabled])',
    '.cm-dialog__body textarea:not([disabled])',
    '.cm-dialog__foot .cm-btn--primary',
];

/** Foco inicial do kit: o elemento com `data-foco-inicial`; senão o 1º campo; sem campos, o botão principal. */
function focarInicio(dialogo: HTMLDialogElement) {
    for (const seletor of FOCO_INICIAL) {
        const alvo = dialogo.querySelector<HTMLElement>(seletor);
        if (alvo) {
            alvo.focus();
            return;
        }
    }
}

function abrir(dialogo: HTMLDialogElement) {
    if (dialogo.open) return;
    if (typeof dialogo.showModal === 'function') dialogo.showModal();
    else dialogo.setAttribute('open', '');
    focarInicio(dialogo);
}

function fechar(dialogo: HTMLDialogElement) {
    if (!dialogo.open) return;
    if (typeof dialogo.close === 'function') dialogo.close();
    else dialogo.removeAttribute('open');
}

/**
 * Diálogo do kit (`.cm-dialog`) sobre o `<dialog>` nativo em modo modal: o navegador prende o Tab dentro dele e
 * devolve o foco a quem abriu. Ao abrir, o foco vai ao 1º campo ou, sem campos, ao botão principal (ou ao elemento com
 * `data-foco-inicial`). Esc cancela. Prefira resolver no próprio conteúdo antes de abrir um diálogo.
 *
 * A largura, a altura máxima com o corpo rolando e o fundo escurecido vêm do `react-components.css` do pacote.
 */
export function Dialog({
    aberto,
    titulo,
    aoFechar,
    rotuloFechar,
    children,
    rodape,
    aoEnviar,
    largura = 'media',
}: DialogProps) {
    const ref = useRef<HTMLDialogElement>(null);
    const idTitulo = useId();

    useEffect(() => {
        const dialogo = ref.current;
        if (!dialogo) return;
        if (aberto) abrir(dialogo);
        else fechar(dialogo);
    }, [aberto]);

    function aoCancelar(evento: SyntheticEvent<HTMLDialogElement>) {
        evento.preventDefault();
        aoFechar();
    }

    function enviar(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        aoEnviar?.();
    }

    const partes = (
        <>
            <div className="cm-dialog__head">
                <button type="button" className="cm-dialog__close" aria-label={rotuloFechar} onClick={aoFechar}>
                    &times;
                </button>
                <h2 className="cm-dialog__title" id={idTitulo}>
                    {titulo}
                </h2>
            </div>
            <div className="cm-dialog__body">{children}</div>
            {rodape && <div className="cm-dialog__foot">{rodape}</div>}
        </>
    );

    return (
        <dialog
            ref={ref}
            className={classes('cm-dialog', largura !== 'media' && `cr-dialog--${largura}`)}
            aria-labelledby={idTitulo}
            onCancel={aoCancelar}
        >
            {aberto &&
                (aoEnviar ? (
                    <form onSubmit={enviar} noValidate style={{ display: 'contents' }}>
                        {partes}
                    </form>
                ) : (
                    partes
                ))}
        </dialog>
    );
}

export interface ConfirmDialogProps {
    aberto: boolean;
    titulo: string;
    /** A pergunta, com o alvo em negrito (ex.: "Excluir a categoria <strong>Bebidas</strong>?"). */
    children: ReactNode;
    rotuloConfirmar: string;
    rotuloCancelar: string;
    rotuloFechar: string;
    aoConfirmar: () => void;
    aoCancelar: () => void;
    /** Enquanto o pedido está em andamento, os botões ficam desabilitados. */
    enviando?: boolean;
    /** Erro da API para a pessoa ler (ex.: "O convite já foi aceito."), abaixo da pergunta. */
    erro?: string;
}

/**
 * Confirmação em dois passos, para ação destrutiva (excluir, zerar, cancelar um pedido): o diálogo nomeia o alvo, e o
 * principal (à direita, com o foco) confirma. Nunca o `confirm()` do navegador.
 */
export function ConfirmDialog({
    aberto,
    titulo,
    children,
    rotuloConfirmar,
    rotuloCancelar,
    rotuloFechar,
    aoConfirmar,
    aoCancelar,
    enviando = false,
    erro,
}: ConfirmDialogProps) {
    return (
        <Dialog
            aberto={aberto}
            titulo={titulo}
            aoFechar={aoCancelar}
            rotuloFechar={rotuloFechar}
            largura="pequena"
            rodape={
                <>
                    <Button variante="secundario" onClick={aoCancelar} disabled={enviando}>
                        {rotuloCancelar}
                    </Button>
                    <Button variante="principal" onClick={aoConfirmar} disabled={enviando}>
                        {rotuloConfirmar}
                    </Button>
                </>
            }
        >
            {children}
            {erro && (
                <Notice tom="perigo" bloco urgente>
                    {erro}
                </Notice>
            )}
        </Dialog>
    );
}
