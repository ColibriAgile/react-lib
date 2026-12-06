import { describe, expect, it } from 'vitest';

import { campoVazio, MENSAGENS_VALIDACAO_PADRAO, mensagemDeErro, validar, type RegrasDeCampo } from './validacao';

const codigo = (valores: Record<string, unknown>, nome: string, regras: RegrasDeCampo) =>
    validar(valores, nome, regras)?.codigo ?? null;

describe('campoVazio', () => {
    it('vale para nulo, indefinido, texto em branco e lista vazia', () => {
        expect(campoVazio(null)).toBe(true);
        expect(campoVazio(undefined)).toBe(true);
        expect(campoVazio('   ')).toBe(true);
        expect(campoVazio([])).toBe(true);
        expect(campoVazio('a')).toBe(false);
        expect(campoVazio(0)).toBe(false);
        expect(campoVazio([1])).toBe(false);
    });
});

describe('validar', () => {
    it('obrigatório', () => {
        const v = { nome: 'Nome', sobrenome: '', email: null };
        expect(codigo(v, 'nome', { obrigatorio: true })).toBeNull();
        expect(codigo(v, 'sobrenome', { obrigatorio: true })).toBe('obrigatorio');
        expect(codigo(v, 'email', { obrigatorio: true })).toBe('obrigatorio');
        expect(codigo(v, 'ausente', { obrigatorio: true })).toBe('obrigatorio');
        expect(codigo(v, 'sobrenome', { obrigatorio: false })).toBeNull();
    });

    it('e-mail (vazio também é erro)', () => {
        expect(codigo({ a: 'abc@gmail.com' }, 'a', { email: true })).toBeNull();
        expect(codigo({ a: 'abcgmail.com' }, 'a', { email: true })).toBe('email');
        expect(codigo({ a: '' }, 'a', { email: true })).toBe('email');
    });

    it('url', () => {
        for (const url of ['http://www.colibri.com.br', 'https://www.colibri.com.br/teste', 'ftp://colibri.com.br']) {
            expect(codigo({ a: url }, 'a', { url: true })).toBeNull();
        }
        for (const url of ['wwwgooglecom', '//www.google.com/teste', '']) {
            expect(codigo({ a: url }, 'a', { url: true })).toBe('url');
        }
    });

    it('cnpj, com ou sem máscara (vazio também é erro)', () => {
        expect(codigo({ a: '11.222.333/0001-81' }, 'a', { cnpj: true })).toBeNull();
        expect(codigo({ a: '11222333000181' }, 'a', { cnpj: true })).toBeNull();
        expect(codigo({ a: '11222333000182' }, 'a', { cnpj: true })).toBe('cnpj');
        expect(codigo({ a: '' }, 'a', { cnpj: true })).toBe('cnpj');
    });

    it('tamanho, com o parâmetro para a mensagem', () => {
        const v = { senha: '123456789' };
        expect(validar(v, 'senha', { tamanhoMinimo: 5 })).toBeNull();
        expect(validar(v, 'senha', { tamanhoMaximo: 5 })).toEqual({ codigo: 'tamanhoMaximo', parametros: { tam: 5 } });
        expect(validar(v, 'senha', { tamanhoMinimo: 20 })).toEqual({
            codigo: 'tamanhoMinimo',
            parametros: { tam: 20 },
        });
        expect(validar({ senha: '' }, 'senha', { tamanhoMinimo: 5 })).toBeNull();
    });

    it('número, maiúscula e especial só cobram quando há valor', () => {
        expect(codigo({ a: 'abc' }, 'a', { temNumero: true })).toBe('temNumero');
        expect(codigo({ a: 'ab1' }, 'a', { temNumero: true })).toBeNull();
        expect(codigo({ a: 'abc' }, 'a', { temMaiuscula: true })).toBe('temMaiuscula');
        expect(codigo({ a: 'abC' }, 'a', { temMaiuscula: true })).toBeNull();
        expect(codigo({ a: 'abc' }, 'a', { temEspecial: true })).toBe('temEspecial');
        expect(codigo({ a: 'ab#' }, 'a', { temEspecial: true })).toBeNull();
        expect(codigo({ a: '' }, 'a', { temNumero: true, temMaiuscula: true, temEspecial: true })).toBeNull();
    });

    it('versão', () => {
        for (const ok of ['1', '1.2', '1.2.3.4']) expect(codigo({ a: ok }, 'a', { versao: true })).toBeNull();
        for (const ruim of ['.1', '1.', '1..2', '1.a']) {
            expect(codigo({ a: ruim }, 'a', { versao: true })).toBe('versao');
        }
    });

    it('cname', () => {
        expect(codigo({ a: 'minha-loja' }, 'a', { cname: true })).toBeNull();
        expect(codigo({ a: 'minha loja' }, 'a', { cname: true })).toBe('cname');
        expect(codigo({ a: 'loja.com' }, 'a', { cname: true })).toBe('cname');
    });

    it('igualA compara com o outro campo', () => {
        const v = { senha: 'abc', confirma: 'abd' };
        expect(codigo(v, 'confirma', { igualA: 'senha' })).toBe('igualA');
        expect(codigo({ senha: 'abc', confirma: 'abc' }, 'confirma', { igualA: 'senha' })).toBeNull();
    });

    it('devolve o primeiro erro na ordem das regras e ignora o name', () => {
        const v = { a: '' };
        expect(codigo(v, 'a', { name: 'a', obrigatorio: true, email: true })).toBe('obrigatorio');
        expect(codigo(v, 'a', { email: true, obrigatorio: true })).toBe('email');
    });
});

describe('mensagemDeErro', () => {
    it('usa o padrão em português e troca o {tam}', () => {
        expect(mensagemDeErro({ codigo: 'obrigatorio' })).toBe(MENSAGENS_VALIDACAO_PADRAO.obrigatorio);
        expect(mensagemDeErro({ codigo: 'tamanhoMinimo', parametros: { tam: 8 } })).toBe('Use ao menos 8 caracteres.');
    });

    it('o app troca só as frases que quiser', () => {
        const mensagens = { obrigatorio: 'Required.', tamanhoMaximo: 'At most {tam}.' };
        expect(mensagemDeErro({ codigo: 'obrigatorio' }, mensagens)).toBe('Required.');
        expect(mensagemDeErro({ codigo: 'tamanhoMaximo', parametros: { tam: 3 } }, mensagens)).toBe('At most 3.');
        expect(mensagemDeErro({ codigo: 'email' }, mensagens)).toBe(MENSAGENS_VALIDACAO_PADRAO.email);
    });
});
