/*
 * Data e hora dos contratos (RFC 3339 com fuso) na tela. Os horários da loja valem no fuso dela (`fusoHorario` da loja
 * no contrato do portal); sem ele, o de Brasília.
 */

export const FUSO_PADRAO = 'America/Sao_Paulo';

export interface OpcoesDeTempo {
    /** Fuso IANA da loja (ex.: `America/Manaus`). */
    fusoHorario?: string;
    /** Idioma da tela (ex.: `pt-BR`, `en`, `es`). */
    idioma?: string;
}

/** Hora e minuto no fuso da loja (ex.: `23:30`). */
export function formatarHora(iso: string, { fusoHorario = FUSO_PADRAO, idioma = 'pt-BR' }: OpcoesDeTempo = {}): string {
    return new Intl.DateTimeFormat(idioma, {
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23',
        timeZone: fusoHorario,
    }).format(new Date(iso));
}

/** Dia, mês e hora no fuso da loja (ex.: `27/11 14:32`), para listas de eventos dos últimos dias. */
export function formatarDataHora(
    iso: string,
    { fusoHorario = FUSO_PADRAO, idioma = 'pt-BR' }: OpcoesDeTempo = {},
): string {
    const data = new Intl.DateTimeFormat(idioma, { day: '2-digit', month: '2-digit', timeZone: fusoHorario }).format(
        new Date(iso),
    );
    return `${data} ${formatarHora(iso, { fusoHorario, idioma })}`;
}

/** Dia da semana por extenso no fuso da loja (ex.: `sexta-feira`). */
export function formatarDiaDaSemana(
    iso: string,
    { fusoHorario = FUSO_PADRAO, idioma = 'pt-BR' }: OpcoesDeTempo = {},
): string {
    return new Intl.DateTimeFormat(idioma, { weekday: 'long', timeZone: fusoHorario }).format(new Date(iso));
}

/** A data (`AAAA-MM-DD`) de um instante no fuso dado. */
function diaNoFuso(instante: Date, fusoHorario: string): string {
    return new Intl.DateTimeFormat('en-CA', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        timeZone: fusoHorario,
    }).format(instante);
}

/**
 * Quantos dias de calendário, no fuso da loja, separam `agora` do instante: 0 hoje, 1 amanhã, -1 ontem. Conta pela data
 * de cada um no fuso, não por blocos de 24 horas.
 */
export function diasAte(iso: string, { agora = new Date(), fusoHorario = FUSO_PADRAO } = {}): number {
    const alvo = Date.parse(`${diaNoFuso(new Date(iso), fusoHorario)}T00:00:00Z`);
    const hoje = Date.parse(`${diaNoFuso(agora, fusoHorario)}T00:00:00Z`);
    return Math.round((alvo - hoje) / 86_400_000);
}

/**
 * Quanto tempo faz (ou falta), como a pessoa fala: "agora", "há 5 minutos", "há 2 horas", "ontem". Para o último
 * contato de um sistema, a última busca de pedidos e afins. Até 45 segundos é "agora"; até 45 minutos, em minutos; até
 * 22 horas, em horas; depois, em dias.
 */
export function formatarTempoRelativo(
    iso: string,
    { agora = new Date(), idioma = 'pt-BR' }: { agora?: Date; idioma?: string } = {},
): string {
    const formato = new Intl.RelativeTimeFormat(idioma, { numeric: 'auto' });
    const segundos = (Date.parse(iso) - agora.getTime()) / 1000;
    const distancia = Math.abs(segundos);
    if (distancia < 45) return formato.format(0, 'second');
    if (distancia < 45 * 60) return formato.format(Math.round(segundos / 60), 'minute');
    if (distancia < 22 * 3600) return formato.format(Math.round(segundos / 3600), 'hour');
    return formato.format(Math.round(segundos / 86_400), 'day');
}
