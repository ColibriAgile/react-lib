import { describe, expect, it } from 'vitest';

import {
    cepValido,
    cnpjValido,
    formatarCentavos,
    formatarCep,
    formatarCnpj,
    formatarTelefone,
    normalizarCentavos,
    normalizarCep,
    normalizarCnpj,
    normalizarTelefone,
    telefoneValido,
} from './formatos';

describe('CNPJ', () => {
    it.each([
        ['', ''],
        ['11', '11'],
        ['112', '11.2'],
        ['11222333', '11.222.333'],
        ['112223330001', '11.222.333/0001'],
        ['11222333000181', '11.222.333/0001-81'],
        ['12abc34501de35', '12.ABC.345/01DE-35'],
    ])('formata %s como %s', (valor, esperado) => {
        expect(formatarCnpj(valor)).toBe(esperado);
    });

    it('normaliza tirando a pontuação, em maiúsculas e com no máximo 14 caracteres', () => {
        expect(normalizarCnpj('11.222.333/0001-81')).toBe('11222333000181');
        expect(normalizarCnpj('12.abc.345/01de-35')).toBe('12ABC34501DE35');
        expect(normalizarCnpj('112223330001819')).toBe('11222333000181');
    });

    it.each([
        ['11.222.333/0001-81', true],
        ['11222333000181', true],
        ['12.ABC.345/01DE-35', true],
        ['11.222.333/0001-82', false],
        ['12.ABC.345/01DE-36', false],
        ['11.111.111/1111-11', false],
        ['00000000000000', false],
        ['1122233300018', false],
        ['12ABC34501DEAB', false],
    ])('%s é válido: %s', (valor, esperado) => {
        expect(cnpjValido(valor)).toBe(esperado);
    });
});

describe('telefone', () => {
    it.each([
        ['', ''],
        ['+551', '(1'],
        ['+5511', '(11'],
        ['+55113', '(11) 3'],
        ['+551134567', '(11) 3456-7'],
        ['+551134567890', '(11) 3456-7890'],
        ['+5511934567890', '(11) 93456-7890'],
        ['+12025550123', '+12025550123'],
    ])('formata %s como %s', (valor, esperado) => {
        expect(formatarTelefone(valor)).toBe(esperado);
    });

    it('normaliza para E.164, com ou sem o +55 colado, e sem dígitos fica vazio', () => {
        expect(normalizarTelefone('(11) 93456-7890')).toBe('+5511934567890');
        expect(normalizarTelefone('+55 (11) 93456-7890')).toBe('+5511934567890');
        expect(normalizarTelefone('55 11 3456 7890')).toBe('+551134567890');
        expect(normalizarTelefone('(11) 93456-78901')).toBe('+5511934567890');
        expect(normalizarTelefone('(')).toBe('');
    });

    it.each([
        ['+551134567890', true],
        ['+5511934567890', true],
        ['+5511834567890', false],
        ['+550134567890', false],
        ['+55113456789', false],
        ['+5511134567890', false],
        ['5511934567890', false],
    ])('%s é válido: %s', (valor, esperado) => {
        expect(telefoneValido(valor)).toBe(esperado);
    });
});

describe('CEP', () => {
    it('formata, normaliza e valida', () => {
        expect(formatarCep('01419')).toBe('01419');
        expect(formatarCep('014190')).toBe('01419-0');
        expect(formatarCep('01419001')).toBe('01419-001');
        expect(normalizarCep('01419-001 ')).toBe('01419001');
        expect(normalizarCep('014190019')).toBe('01419001');
        expect(cepValido('01419001')).toBe(true);
        expect(cepValido('01419-001')).toBe(false);
        expect(cepValido('0141900')).toBe(false);
    });
});

describe('dinheiro', () => {
    it.each([
        [0, 'R$ 0,00'],
        [5, 'R$ 0,05'],
        [5490, 'R$ 54,90'],
        [123456, 'R$ 1.234,56'],
        [-1500, '-R$ 15,00'],
    ])('formatarCentavos(%i) é "%s"', (centavos, texto) => {
        expect(formatarCentavos(centavos)).toBe(texto);
    });

    it('formatarCentavos sem o símbolo, para o campo', () => {
        expect(formatarCentavos(123456, { simbolo: false })).toBe('1.234,56');
        expect(formatarCentavos(0, { simbolo: false })).toBe('0,00');
    });

    it('formatarCentavos em outro idioma', () => {
        expect(formatarCentavos(5490, { idioma: 'en' })).toBe('R$54.90');
    });

    it.each([
        ['', null],
        ['R$', null],
        ['5', 5],
        ['0,05', 5],
        ['54,90', 5490],
        ['R$ 1.234,56', 123456],
        ['000', 0],
        ['12345678901', 123456789],
    ])('normalizarCentavos("%s") é %s', (texto, centavos) => {
        expect(normalizarCentavos(texto)).toBe(centavos);
    });
});
