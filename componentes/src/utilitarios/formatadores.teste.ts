import { describe, expect, it } from 'vitest';

import {
    agruparComHifen,
    arredondar,
    formatarCodigoAtivacao,
    formatarDataBR,
    formatarDataHoraBR,
    formatarDataHoraSegundosBR,
    formatarIdInstalacao,
    formatarPreco,
    formatarPrecoSemMoeda,
    formatarPrecoZero,
    formatarQuantidade,
    idCurto,
    semAcento,
} from './formatadores';

/** O Intl pt-BR usa espaço sem quebra entre o R$ e o número. */
const normal = (texto: string) => texto.replace(/ /g, ' ');

describe('datas', () => {
    const instante = '2021-01-01T03:00:00.000Z';

    it('mostram a data no fuso pedido', () => {
        expect(formatarDataBR(instante, { fusoHorario: 'UTC' })).toBe('01/01/2021');
        expect(formatarDataHoraBR(instante, { fusoHorario: 'UTC' })).toBe('01/01/2021 03:00');
        expect(formatarDataHoraSegundosBR(instante, { fusoHorario: 'UTC' })).toBe('01/01/2021 03:00:00');
    });

    it('convertem para outro fuso, virando o dia quando for o caso', () => {
        const sp = { fusoHorario: 'America/Sao_Paulo' };
        expect(formatarDataBR(instante, sp)).toBe('01/01/2021');
        expect(formatarDataHoraBR(instante, sp)).toBe('01/01/2021 00:00');
        expect(formatarDataHoraSegundosBR(instante, sp)).toBe('01/01/2021 00:00:00');
        expect(formatarDataBR('2021-01-01T01:00:00.000Z', sp)).toBe('31/12/2020');
    });

    it('aceitam Date e número', () => {
        const data = new Date(Date.UTC(2021, 5, 15, 12, 30, 45));
        expect(formatarDataHoraSegundosBR(data, { fusoHorario: 'UTC' })).toBe('15/06/2021 12:30:45');
        expect(formatarDataHoraBR(data.getTime(), { fusoHorario: 'UTC' })).toBe('15/06/2021 12:30');
    });

    it('texto só com data vale no dia dele, sem escorregar para o dia anterior', () => {
        expect(formatarDataBR('2021-01-01')).toBe('01/01/2021');
    });

    it('meia-noite aparece como 00:00, não 24:00', () => {
        expect(formatarDataHoraBR('2021-01-01T00:00:00.000Z', { fusoHorario: 'UTC' })).toBe('01/01/2021 00:00');
    });

    it('vazio e data inválida devolvem null', () => {
        for (const vazio of [null, undefined, '']) {
            expect(formatarDataBR(vazio)).toBeNull();
            expect(formatarDataHoraBR(vazio)).toBeNull();
            expect(formatarDataHoraSegundosBR(vazio)).toBeNull();
        }
        expect(formatarDataBR('não é data')).toBeNull();
    });
});

describe('códigos', () => {
    it('agrupa com hífen e põe em maiúsculas', () => {
        expect(agruparComHifen('abcdefghij', 4)).toBe('ABCD-EFGH-IJ');
        expect(agruparComHifen('', 4)).toBe('');
        expect(agruparComHifen(null, 4)).toBe('');
    });

    it('id de instalação em grupos de 4 e código de ativação em grupos de 3', () => {
        expect(formatarIdInstalacao('abcd1234efgh')).toBe('ABCD-1234-EFGH');
        expect(formatarCodigoAtivacao('abc123def')).toBe('ABC-123-DEF');
        expect(formatarCodigoAtivacao(undefined)).toBe('');
    });
});

describe('números', () => {
    const valor = 123456789.12345679;

    it('preço com e sem moeda, zero e quantidade', () => {
        expect(normal(formatarPreco(valor))).toBe('R$ 123.456.789,12');
        expect(formatarPrecoSemMoeda(valor)).toBe('123.456.789,12');
        expect(formatarPrecoSemMoeda(5)).toBe('5');
        expect(normal(formatarPrecoZero(valor))).toBe('R$ 123.456.789,12');
        expect(formatarPrecoZero(0)).toBe('0');
        expect(formatarQuantidade(valor)).toBe('123.456.789,1235');
    });

    it('arredonda sem o erro de ponto flutuante', () => {
        expect(arredondar(1.005, 2)).toBe(1.01);
        expect(arredondar(2.5, 0)).toBe(3);
        expect(arredondar(-1.005, 2)).toBe(-1);
        expect(arredondar(10.123456, 3)).toBe(10.123);
    });
});

describe('texto', () => {
    it('semAcento tira acento, põe em minúsculas e apara', () => {
        expect(semAcento('  AÇÃO é Útil ')).toBe('acao e util');
        expect(semAcento('Straße Œuvre Ørsted')).toBe('strasse oeuvre orsted');
        expect(semAcento('')).toBe('');
        expect(semAcento(null)).toBe('');
        expect(semAcento(undefined)).toBe('');
    });

    it('idCurto tem 8 caracteres hexadecimais e varia', () => {
        const ids = new Set(Array.from({ length: 20 }, idCurto));
        expect(ids.size).toBeGreaterThan(15);
        for (const id of ids) expect(id).toMatch(/^[0-9a-f]{8}$/);
    });
});
