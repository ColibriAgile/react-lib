import type { ReactNode } from 'react';

import { classes } from './classes';

export interface Requisito {
    /** Identifica o item na lista (ex.: o valor do enum `conferencia[].item` do contrato do admin). */
    chave: string;
    rotulo: ReactNode;
    ok: boolean;
    /** Embaixo do rótulo, em texto de apoio (ex.: "44 produtos, 41 com foto"). */
    detalhe?: ReactNode;
}

export interface TextosRequisitos {
    /** Lido antes do item feito, pelo leitor de tela (ex.: "Feito:"). */
    feito: string;
    /** Lido antes do item pendente (ex.: "Pendente:"). */
    pendente: string;
    /** Acima da lista, com `resumo` (ex.: "5 de 7 itens conferidos"). */
    resumo: (feitos: number, total: number) => string;
}

export const TEXTOS_REQUISITOS_PADRAO: TextosRequisitos = {
    feito: 'Feito:',
    pendente: 'Pendente:',
    resumo: (feitos, total) => `${feitos} de ${total} ${total === 1 ? 'item feito' : 'itens feitos'}`,
};

export interface RequirementListProps {
    itens: readonly Requisito[];
    /** `aria-label` da lista, quando o título da seção em volta não a nomeia. */
    rotulo?: string;
    /** Mostra a contagem acima da lista (ex.: "5 de 7 itens feitos"). */
    resumo?: boolean;
    /**
     * `aviso` (o padrão): o pendente é um problema a resolver, como na conferência do operador antes de aprovar a loja.
     * `neutro`: o pendente é só o próximo passo, como no que falta para a loja enviar o cadastro.
     */
    tomPendente?: 'aviso' | 'neutro';
    textos?: Partial<TextosRequisitos>;
}

/**
 * Lista do que já está feito e do que falta: a conferência da loja antes da aprovação, no admin, e o que falta para
 * enviar o cadastro, no portal. Cada item tem o ícone do estado e o estado em texto para o leitor de tela; a ordem é a
 * de quem chama.
 */
export function RequirementList({
    itens,
    rotulo,
    resumo = false,
    tomPendente = 'aviso',
    textos,
}: RequirementListProps) {
    const t = { ...TEXTOS_REQUISITOS_PADRAO, ...textos };
    const feitos = itens.filter((item) => item.ok).length;
    return (
        <div className="cr-requisitos">
            {resumo && <p className="cr-requisitos__resumo">{t.resumo(feitos, itens.length)}</p>}
            <ul className="cr-requisitos__lista" aria-label={rotulo}>
                {itens.map((item) => {
                    const estado = item.ok ? 'is-ok' : tomPendente === 'aviso' ? 'is-aviso' : 'is-pendente';
                    const icone = item.ok
                        ? 'bi-check-circle-fill'
                        : tomPendente === 'aviso'
                          ? 'bi-exclamation-circle-fill'
                          : 'bi-circle';
                    return (
                        <li key={item.chave} className={classes('cr-requisitos__item', estado)}>
                            <i className={`bi ${icone}`} aria-hidden="true" />
                            <span className="cr-requisitos__texto">
                                <span>
                                    <span className="cr-oculto">{item.ok ? t.feito : t.pendente} </span>
                                    {item.rotulo}
                                </span>
                                {item.detalhe && <span className="cr-requisitos__detalhe">{item.detalhe}</span>}
                            </span>
                        </li>
                    );
                })}
            </ul>
        </div>
    );
}
