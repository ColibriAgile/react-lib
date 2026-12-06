import { describe, expect, it, vi } from 'vitest';

import { criarApi, isErro, isLoading, isSucesso, type RequisicaoHttp, type RespostaHttp } from './api';
import { criarRastreador } from './carregamento';

function montar(cliente: (r: RequisicaoHttp) => Promise<RespostaHttp>) {
    const rastreador = criarRastreador();
    const aoNaoAutorizado = vi.fn();
    const aoErrar = vi.fn();
    const api = criarApi({ cliente, aoNaoAutorizado, aoErrar, rastrear: rastreador.rastrear });
    return { api, rastreador, aoNaoAutorizado, aoErrar };
}

describe('isSucesso, isErro e isLoading', () => {
    it('classificam a resposta pelo status', () => {
        for (const status of [200, 201, 202, 204]) {
            expect(isSucesso({ status })).toBe(true);
            expect(isErro({ status })).toBe(false);
        }
        for (const status of [400, 401, 404, 500]) {
            expect(isSucesso({ status })).toBe(false);
            expect(isErro({ status })).toBe(true);
        }
    });

    it('resposta carregando, vazia ou sem status não é sucesso nem erro', () => {
        expect(isLoading({ loading: true })).toBe(true);
        expect(isSucesso({ loading: true, status: 200 })).toBe(false);
        expect(isErro({ loading: true, status: 500 })).toBe(false);
        expect(isSucesso(undefined)).toBe(false);
        expect(isErro(null)).toBe(false);
        expect(isErro({})).toBe(false);
        expect(isLoading(undefined)).toBe(false);
    });
});

describe('criarApi', () => {
    it('monta a requisição de cada verbo', async () => {
        const cliente = vi.fn<(r: RequisicaoHttp) => Promise<RespostaHttp>>(async () => ({ status: 200 }));
        const { api } = montar(cliente);

        await api.get('/a');
        await api.del('/b');
        await api.post('/c', { x: 1 });
        await api.put('/d', { y: 2 });

        expect(cliente.mock.calls.map(([r]) => r)).toEqual([
            { url: '/a', method: 'get' },
            { url: '/b', method: 'delete' },
            { url: '/c', method: 'post', data: { x: 1 } },
            { url: '/d', method: 'put', data: { y: 2 } },
        ]);
    });

    it('envia arquivo como multipart, com o progresso', async () => {
        const cliente = vi.fn<(r: RequisicaoHttp) => Promise<RespostaHttp>>(async () => ({ status: 201 }));
        const { api } = montar(cliente);
        const dados = new FormData();
        const progresso = vi.fn();

        await api.enviarArquivo('/up', dados, true, progresso);

        expect(cliente).toHaveBeenCalledWith({
            url: '/up',
            method: 'post',
            data: dados,
            headers: { 'Content-Type': 'multipart/form-data' },
            onUploadProgress: progresso,
        });
    });

    it('envia blob com o tipo informado e, sem tipo, como binário', async () => {
        const cliente = vi.fn<(r: RequisicaoHttp) => Promise<RespostaHttp>>(async () => ({ status: 200 }));
        const { api } = montar(cliente);
        const blob = new Blob(['x']);

        await api.enviarBlob('/b1', blob, 'image/png');
        await api.enviarBlob('/b2', blob);

        expect(cliente.mock.calls[0]?.[0].headers).toEqual({ 'Content-Type': 'image/png' });
        expect(cliente.mock.calls[1]?.[0].headers).toEqual({ 'Content-Type': 'application/octet-stream' });
    });

    it('devolve a resposta do erro sem lançar e avisa o aoErrar', async () => {
        const resposta = { status: 500 };
        const { api, aoErrar, aoNaoAutorizado } = montar(async () => {
            throw Object.assign(new Error('falhou'), { response: resposta });
        });

        await expect(api.get('/x')).resolves.toBe(resposta);
        expect(aoErrar).toHaveBeenCalledTimes(1);
        expect(aoNaoAutorizado).not.toHaveBeenCalled();
    });

    it('sem resposta (rede caída) devolve undefined', async () => {
        const { api } = montar(async () => {
            throw new Error('rede');
        });
        await expect(api.get('/x')).resolves.toBeUndefined();
    });

    it('chama o aoNaoAutorizado no 401 e ainda devolve a resposta', async () => {
        const resposta = { status: 401 };
        const { api, aoNaoAutorizado } = montar(async () => {
            throw Object.assign(new Error('401'), { response: resposta });
        });

        await expect(api.get('/x')).resolves.toBe(resposta);
        expect(aoNaoAutorizado).toHaveBeenCalledTimes(1);
    });

    it('sem aoNaoAutorizado, o 401 manda para a raiz do site', async () => {
        const original = window.location;
        const local = { href: '/pagina' };
        Object.defineProperty(window, 'location', { configurable: true, value: local });
        try {
            const api = criarApi({
                cliente: async () => {
                    throw Object.assign(new Error('401'), { response: { status: 401 } });
                },
                aoErrar: () => {},
                rastrear: (p) => p,
            });
            await api.get('/x');
            expect(local.href).toBe('/');
        } finally {
            Object.defineProperty(window, 'location', { configurable: true, value: original });
        }
    });

    it('rastreia a requisição enquanto dura e só quando comCarregamento não é false', async () => {
        let terminar: (r: RespostaHttp) => void = () => {};
        const { api, rastreador } = montar(() => new Promise<RespostaHttp>((resolve) => (terminar = resolve)));

        const pendente = api.get('/lenta');
        expect(rastreador.emAndamento()).toBe(true);
        terminar({ status: 200 });
        await pendente;
        await Promise.resolve();
        expect(rastreador.emAndamento()).toBe(false);

        const silenciosa = api.get('/silenciosa', false);
        expect(rastreador.emAndamento()).toBe(false);
        terminar({ status: 200 });
        await silenciosa;
    });
});
