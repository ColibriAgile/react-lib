import type { ReactNode } from 'react';

import { classes } from './classes';

export type TomAviso = 'neutro' | 'sucesso' | 'aviso' | 'perigo';

const TONS: Record<TomAviso, { classe?: string; icone: string }> = {
    neutro: { icone: 'bi-info-circle' },
    sucesso: { classe: 'cm-notice--success', icone: 'bi-check-circle-fill' },
    aviso: { classe: 'cm-notice--warning', icone: 'bi-exclamation-triangle' },
    perigo: { classe: 'cm-notice--danger', icone: 'bi-exclamation-octagon' },
};

export interface NoticeProps {
    children: ReactNode;
    tom?: TomAviso;
    /** Ocupa a largura toda (`.cm-notice--block`), como o aviso logo abaixo da barra de ferramentas. */
    bloco?: boolean;
    /** Troca o ícone padrão do tom (classe do Bootstrap Icons sem o prefixo `bi `). */
    icone?: string;
    /** Anuncia na hora (`role="alert"`), para o erro que a pessoa precisa ler já, como a credencial recusada. */
    urgente?: boolean;
}

/**
 * Faixa de estado (`.cm-notice`): conexões e situações, como "Aberta agora, fecha às 23:30". Com `role="status"`, o
 * leitor de tela anuncia a mudança. Erro bloqueante usa o `Alert`.
 */
export function Notice({ children, tom = 'neutro', bloco = false, icone, urgente = false }: NoticeProps) {
    const config = TONS[tom];
    return (
        <div
            className={classes('cm-notice', config.classe, bloco && 'cm-notice--block')}
            role={urgente ? 'alert' : 'status'}
        >
            <i className={`bi ${icone ?? config.icone}`} aria-hidden="true" />
            <span>{children}</span>
        </div>
    );
}

export interface AlertProps {
    titulo: string;
    /** A causa e o próximo passo. */
    children: ReactNode;
    /** Alerta de aviso (`.cm-alert--warning`) em vez de erro. */
    aviso?: boolean;
}

/** Erro bloqueante (`.cm-alert`, `role="alert"`): título curto, a causa e o próximo passo. */
export function Alert({ titulo, children, aviso = false }: AlertProps) {
    return (
        <div className={classes('cm-alert', aviso && 'cm-alert--warning')} role="alert">
            <i className={`bi ${aviso ? 'bi-exclamation-triangle' : 'bi-exclamation-octagon'}`} aria-hidden="true" />
            <div>
                <p>
                    <strong>{titulo}</strong>
                </p>
                <p>{children}</p>
            </div>
        </div>
    );
}
