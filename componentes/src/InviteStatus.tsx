import { Tag } from './Tag';
import { formatarTempoRelativo } from './tempo';

/** O convite ainda vale? Os contratos não trazem a situação: o convite pendente vale até o `expiraEm`. */
export function conviteExpirado(expiraEm: string, agora: Date = new Date()): boolean {
    return Date.parse(expiraEm) <= agora.getTime();
}

export interface TextosSituacaoConvite {
    pendente: string;
    expirado: string;
    /** Com o tempo relativo (ex.: "expira em 3 dias", "expira amanhã"). */
    expira: (quando: string) => string;
    /** Com o tempo relativo (ex.: "expirou há 2 dias", "expirou ontem"). */
    expirou: (quando: string) => string;
}

export const TEXTOS_SITUACAO_CONVITE_PADRAO: TextosSituacaoConvite = {
    pendente: 'Pendente',
    expirado: 'Expirado',
    expira: (quando) => `expira ${quando}`,
    expirou: (quando) => `expirou ${quando}`,
};

export interface InviteStatusProps {
    /** O `expiraEm` do convite. */
    expiraEm: string;
    /** Idioma do tempo relativo. */
    idioma?: string;
    textos?: Partial<TextosSituacaoConvite>;
    /** O instante de referência; nos testes, um fixo. */
    agora?: Date;
}

/**
 * Situação de um convite na célula da tabela: a etiqueta Pendente ou Expirado e, embaixo, quando expira ou expirou. O
 * expirado pede atenção (aviso): o convite só volta a valer se alguém o reenviar.
 */
export function InviteStatus({ expiraEm, idioma = 'pt-BR', textos, agora }: InviteStatusProps) {
    const t = { ...TEXTOS_SITUACAO_CONVITE_PADRAO, ...textos };
    const expirado = conviteExpirado(expiraEm, agora);
    const quando = formatarTempoRelativo(expiraEm, { agora, idioma });
    return (
        <div className="cr-situacao">
            <Tag tom={expirado ? 'aviso' : 'padrao'}>{expirado ? t.expirado : t.pendente}</Tag>
            <span className="cr-situacao__detalhe">{expirado ? t.expirou(quando) : t.expira(quando)}</span>
        </div>
    );
}
