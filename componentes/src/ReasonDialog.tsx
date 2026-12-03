'use client';

import { useRef, useState, type ReactNode } from 'react';

import { Button } from './Button';
import { Dialog } from './Dialog';
import { Field, Textarea } from './Form';
import { Notice } from './Notice';

export interface TextosMotivo {
    /** Erro do motivo curto demais (ex.: "Escreva o motivo com pelo menos 10 caracteres."). */
    curto: (minimo: number) => string;
    /** Contador abaixo do campo (ex.: "12/500"). */
    contador: (atual: number, maximo: number) => string;
}

export const TEXTOS_MOTIVO_PADRAO: TextosMotivo = {
    curto: (minimo) => `Escreva o motivo com pelo menos ${minimo} caracteres.`,
    contador: (atual, maximo) => `${atual}/${maximo}`,
};

export interface ReasonDialogProps {
    aberto: boolean;
    titulo: string;
    /** A pergunta, com o alvo em negrito e a consequência (ex.: "Suspender <strong>Bella Massa</strong>? O catálogo sai do ar."). */
    children: ReactNode;
    /** Rótulo do campo (ex.: "Motivo da suspensão"). */
    rotuloMotivo: string;
    /** Dica sobre quem lê o motivo (ex.: "A loja vê este texto no portal."). */
    dica?: ReactNode;
    /** Tamanho mínimo e máximo, sem contar os espaços das pontas; os do schema `Motivo` dos contratos por padrão. */
    minimo?: number;
    maximo?: number;
    rotuloConfirmar: string;
    rotuloCancelar: string;
    rotuloFechar: string;
    /** Recebe o motivo sem os espaços das pontas, já com o tamanho conferido. */
    aoConfirmar: (motivo: string) => void;
    aoCancelar: () => void;
    /** Enquanto o pedido está em andamento, os botões ficam desabilitados. */
    enviando?: boolean;
    /** Erro da API para a pessoa ler (ex.: "A loja já está suspensa."), acima do campo. */
    erro?: string;
    textos?: Partial<TextosMotivo>;
}

/**
 * Confirmação de uma ação que exige motivo, como suspender ou devolver uma loja: a pergunta, o campo do motivo com o
 * contador e Cancelar e o principal no rodapé. Enter não envia (o campo tem várias linhas); o principal envia. Motivo
 * curto demais não chega ao app: o erro aparece no campo, que recebe o foco. Ao abrir de novo, o campo vem vazio.
 */
export function ReasonDialog({
    aberto,
    titulo,
    children,
    rotuloMotivo,
    dica,
    minimo = 10,
    maximo = 500,
    rotuloConfirmar,
    rotuloCancelar,
    rotuloFechar,
    aoConfirmar,
    aoCancelar,
    enviando = false,
    erro,
    textos,
}: ReasonDialogProps) {
    const t = { ...TEXTOS_MOTIVO_PADRAO, ...textos };
    const [motivo, setMotivo] = useState('');
    const [tentou, setTentou] = useState(false);
    const [abertoAntes, setAbertoAntes] = useState(aberto);
    const campo = useRef<HTMLTextAreaElement>(null);

    // Ao abrir de novo, o campo volta vazio. Ajuste durante a renderização, sem efeito (padrão do React para estado
    // que depende de uma prop).
    if (aberto !== abertoAntes) {
        setAbertoAntes(aberto);
        if (aberto) {
            setMotivo('');
            setTentou(false);
        }
    }

    const texto = motivo.trim();
    const curto = texto.length < minimo;

    function confirmar() {
        if (curto) {
            setTentou(true);
            campo.current?.focus();
            return;
        }
        aoConfirmar(texto);
    }

    return (
        <Dialog
            aberto={aberto}
            titulo={titulo}
            aoFechar={aoCancelar}
            rotuloFechar={rotuloFechar}
            aoEnviar={confirmar}
            rodape={
                <>
                    <Button variante="secundario" onClick={aoCancelar} disabled={enviando}>
                        {rotuloCancelar}
                    </Button>
                    <Button variante="principal" type="submit" disabled={enviando}>
                        {rotuloConfirmar}
                    </Button>
                </>
            }
        >
            <div className="cr-campos">
                <p>{children}</p>
                {erro && (
                    <Notice tom="perigo" bloco urgente>
                        {erro}
                    </Notice>
                )}
                <Field
                    rotulo={rotuloMotivo}
                    erro={tentou && curto ? t.curto(minimo) : undefined}
                    dica={
                        <>
                            {dica && <span>{dica} </span>}
                            <span className="cr-contador">{t.contador(motivo.length, maximo)}</span>
                        </>
                    }
                >
                    {(controle) => (
                        <Textarea
                            {...controle}
                            ref={campo}
                            rows={4}
                            maxLength={maximo}
                            value={motivo}
                            onChange={(evento) => setMotivo(evento.target.value)}
                            disabled={enviando}
                        />
                    )}
                </Field>
            </div>
        </Dialog>
    );
}
