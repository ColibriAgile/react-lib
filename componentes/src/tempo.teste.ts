import { describe, expect, it } from 'vitest';

import { diasAte, formatarDiaDaSemana, formatarHora, formatarTempoRelativo } from './tempo';

const agora = new Date('2026-11-27T15:00:00-03:00');

describe('formatarHora', () => {
    it('mostra hora e minuto no fuso da loja, com Brasília por padrão', () => {
        expect(formatarHora('2026-11-27T23:30:00-03:00')).toBe('23:30');
        expect(formatarHora('2026-11-28T02:30:00Z')).toBe('23:30');
        expect(formatarHora('2026-11-27T23:30:00-03:00', { fusoHorario: 'America/Manaus' })).toBe('22:30');
        expect(formatarHora('2026-11-27T00:05:00-03:00')).toBe('00:05');
    });
});

describe('diasAte e formatarDiaDaSemana', () => {
    it('contam os dias pela data no fuso da loja, não por blocos de 24 horas', () => {
        expect(diasAte('2026-11-27T23:00:00-03:00', { agora })).toBe(0);
        expect(diasAte('2026-11-28T01:00:00Z', { agora })).toBe(0);
        expect(diasAte('2026-11-28T00:30:00-03:00', { agora })).toBe(1);
        expect(diasAte('2026-11-29T11:00:00-03:00', { agora })).toBe(2);
        expect(diasAte('2026-11-26T11:00:00-03:00', { agora })).toBe(-1);
        expect(formatarDiaDaSemana('2026-11-29T11:00:00-03:00')).toBe('domingo');
        expect(formatarDiaDaSemana('2026-11-29T11:00:00-03:00', { idioma: 'en' })).toBe('Sunday');
    });
});

describe('formatarTempoRelativo', () => {
    it.each([
        ['2026-11-27T14:59:40-03:00', 'agora', 'now'],
        ['2026-11-27T14:55:00-03:00', 'há 5 minutos', '5 minutes ago'],
        ['2026-11-27T14:10:00-03:00', 'há 1 hora', '1 hour ago'],
        ['2026-11-27T10:00:00-03:00', 'há 5 horas', '5 hours ago'],
        ['2026-11-26T10:00:00-03:00', 'ontem', 'yesterday'],
        ['2026-11-24T10:00:00-03:00', 'há 3 dias', '3 days ago'],
        ['2026-11-27T15:20:00-03:00', 'em 20 minutos', 'in 20 minutes'],
    ])('%s: "%s" ("%s" em inglês)', (iso, ptBR, en) => {
        expect(formatarTempoRelativo(iso, { agora })).toBe(ptBR);
        expect(formatarTempoRelativo(iso, { agora, idioma: 'en' })).toBe(en);
    });
});
