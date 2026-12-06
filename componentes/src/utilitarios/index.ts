export { criarApi, isErro, isLoading, isSucesso } from './api';
export type { Api, ClienteHttp, OpcoesApi, RequisicaoHttp, RespostaHttp } from './api';
export { AuthProvider, useAuth } from './autenticacao';
export type { AuthContextValue, AuthProviderProps } from './autenticacao';
export { criarRastreador, LoadingProvider, rastreadorPadrao, useLoading } from './carregamento';
export type { LoadingContextValue, LoadingProviderProps, Rastreador } from './carregamento';
export {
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
export type { OpcoesDeData, ValorDeData } from './formatadores';
export { useDimensoes } from './useDimensoes';
export type { Dimensoes } from './useDimensoes';
export { useFormulario } from './useFormulario';
export type { OpcoesDoFormulario, ValoresDoFormulario } from './useFormulario';
export { campoVazio, MENSAGENS_VALIDACAO_PADRAO, mensagemDeErro, validar } from './validacao';
export type { CodigoDeErro, ErroDeValidacao, MensagensDeValidacao, RegrasDeCampo } from './validacao';
