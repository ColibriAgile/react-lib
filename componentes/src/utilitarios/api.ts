import { rastreadorPadrao } from './carregamento';

/*
 * Chamadas REST dos apps. O cliente HTTP (axios ou outro) vem por parâmetro: a lib não depende dele. As funções nunca
 * lançam erro de rede ou de status HTTP: devolvem a resposta do erro (ou `undefined` sem resposta), e o app decide
 * com `isSucesso` e `isErro`.
 */

/** Requisição no formato do axios; só os campos que a lib monta. */
export interface RequisicaoHttp {
    url: string;
    method: 'get' | 'delete' | 'post' | 'put';
    data?: unknown;
    headers?: Record<string, string>;
    onUploadProgress?: (evento: unknown) => void;
}

/** Resposta no formato do axios; só os campos que a lib lê. `loading` é de respostas que o app monta à mão. */
export interface RespostaHttp<T = unknown> {
    status?: number;
    data?: T;
    loading?: boolean;
}

export type ClienteHttp = (requisicao: RequisicaoHttp) => Promise<RespostaHttp>;

const STATUS_DE_SUCESSO = [200, 201, 202, 204];

/** A resposta terminou com um status que não é de sucesso (200, 201, 202 ou 204). */
export function isErro(resposta: RespostaHttp | undefined | null): boolean {
    return !!resposta && !resposta.loading && !!resposta.status && !STATUS_DE_SUCESSO.includes(resposta.status);
}

/** A resposta terminou com 200, 201, 202 ou 204. */
export function isSucesso(resposta: RespostaHttp | undefined | null): boolean {
    return !!resposta && !resposta.loading && !!resposta.status && STATUS_DE_SUCESSO.includes(resposta.status);
}

/** A resposta ainda está carregando (estado montado pelo app). */
export function isLoading(resposta: RespostaHttp | undefined | null): boolean {
    return !!resposta && !!resposta.loading;
}

export interface OpcoesApi {
    /** Cliente HTTP: recebe a requisição e devolve a resposta (por exemplo, a instância do axios). */
    cliente: ClienteHttp;
    /**
     * Chamado no status 401. Sem ele, vai para a raiz do site (`/`), onde o app mostra o login, como a camada antiga.
     * Passe uma função que abre o login do app para outro comportamento.
     */
    aoNaoAutorizado?: () => void;
    /** Marca a requisição como em andamento. Sem ele, o `rastreadorPadrao`, que o `LoadingProvider` observa. */
    rastrear?: <T>(promessa: Promise<T>) => Promise<T>;
    /** Chamado com o erro da requisição. Sem ele, `console.error`. */
    aoErrar?: (erro: unknown) => void;
}

export interface Api {
    /** Faz a requisição. `comCarregamento` (padrão `true`) a passa pelo rastreador. */
    executar: (requisicao: RequisicaoHttp, comCarregamento?: boolean) => Promise<RespostaHttp | undefined>;
    get: (url: string, comCarregamento?: boolean) => Promise<RespostaHttp | undefined>;
    del: (url: string, comCarregamento?: boolean) => Promise<RespostaHttp | undefined>;
    post: (url: string, dados?: unknown, comCarregamento?: boolean) => Promise<RespostaHttp | undefined>;
    put: (url: string, dados?: unknown, comCarregamento?: boolean) => Promise<RespostaHttp | undefined>;
    /** Envio de arquivo (`multipart/form-data`), com o progresso do envio opcional. */
    enviarArquivo: (
        url: string,
        dados: FormData,
        comCarregamento?: boolean,
        aoProgredir?: (evento: unknown) => void,
    ) => Promise<RespostaHttp | undefined>;
    /** Envio de conteúdo binário com o `Content-Type` informado (padrão `application/octet-stream`). */
    enviarBlob: (
        url: string,
        dados: Blob | ArrayBuffer,
        tipoConteudo?: string,
        comCarregamento?: boolean,
    ) => Promise<RespostaHttp | undefined>;
}

/** Monta as chamadas REST do app sobre o cliente HTTP dele. */
export function criarApi({
    cliente,
    aoNaoAutorizado = () => {
        window.location.href = '/';
    },
    rastrear = rastreadorPadrao.rastrear,
    aoErrar = (erro) => console.error(erro),
}: OpcoesApi): Api {
    async function tentar(requisicao: RequisicaoHttp): Promise<RespostaHttp | undefined> {
        try {
            return await cliente(requisicao);
        } catch (erro) {
            aoErrar(erro);
            const resposta = (erro as { response?: RespostaHttp } | null)?.response;
            if (resposta?.status === 401) aoNaoAutorizado();
            return resposta;
        }
    }

    function executar(requisicao: RequisicaoHttp, comCarregamento = true) {
        const promessa = tentar(requisicao);
        return comCarregamento ? rastrear(promessa) : promessa;
    }

    return {
        executar,
        get: (url, comCarregamento) => executar({ url, method: 'get' }, comCarregamento),
        del: (url, comCarregamento) => executar({ url, method: 'delete' }, comCarregamento),
        post: (url, dados, comCarregamento) => executar({ url, method: 'post', data: dados }, comCarregamento),
        put: (url, dados, comCarregamento) => executar({ url, method: 'put', data: dados }, comCarregamento),
        enviarArquivo: (url, dados, comCarregamento, aoProgredir) =>
            executar(
                {
                    url,
                    method: 'post',
                    data: dados,
                    headers: { 'Content-Type': 'multipart/form-data' },
                    onUploadProgress: aoProgredir,
                },
                comCarregamento,
            ),
        enviarBlob: (url, dados, tipoConteudo = 'application/octet-stream', comCarregamento) =>
            executar({ url, method: 'post', data: dados, headers: { 'Content-Type': tipoConteudo } }, comCarregamento),
    };
}
