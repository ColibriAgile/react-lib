import { cnpjValido } from '../formatos';

/*
 * Validação de campos de formulário. As regras devolvem um código de erro; o texto sai de `mensagens`, com padrão em
 * português, e o app troca as frases (ou traduz) passando o seu próprio mapa. Sem biblioteca de i18n.
 */

/** Regras aceitas, com o valor que cada uma recebe. `true` liga; `false` ou ausente desliga. */
export interface RegrasDeCampo {
    /** Não pode ficar vazio. */
    obrigatorio?: boolean;
    /** E-mail válido. Vazio também é erro. */
    email?: boolean;
    /** CNPJ completo e com os dígitos certos (numérico ou alfanumérico). Vazio também é erro. */
    cnpj?: boolean;
    /** URL `http`, `https` ou `ftp`. Vazio também é erro. */
    url?: boolean;
    /** Quantidade mínima de caracteres (vazio passa: junte com `obrigatorio`). */
    tamanhoMinimo?: number;
    /** Quantidade máxima de caracteres (vazio passa). */
    tamanhoMaximo?: number;
    /** Tem ao menos um número (vazio passa). */
    temNumero?: boolean;
    /** Tem ao menos uma letra maiúscula (vazio passa). */
    temMaiuscula?: boolean;
    /** Tem ao menos um caractere especial (vazio passa). */
    temEspecial?: boolean;
    /** Só números separados por ponto, sem ponto no começo, no fim nem dobrado (`1.2.3`). Vazio passa. */
    versao?: boolean;
    /** Sem espaço nem caractere especial, como um nome de CNAME. Vazio passa. */
    cname?: boolean;
    /** Igual ao valor do campo com este nome. */
    igualA?: string;
    /** Nome do campo, quando difere do `name` do elemento. Não é uma regra. */
    name?: string;
}

export type CodigoDeErro = Exclude<keyof RegrasDeCampo, 'name'>;

export interface ErroDeValidacao {
    codigo: CodigoDeErro;
    /** `tam` nas regras de tamanho, para o `{tam}` da mensagem. */
    parametros?: { tam: number };
}

export type MensagensDeValidacao = Record<CodigoDeErro, string>;

export const MENSAGENS_VALIDACAO_PADRAO: MensagensDeValidacao = {
    obrigatorio: 'Campo obrigatório.',
    email: 'E-mail inválido.',
    cnpj: 'CNPJ inválido.',
    url: 'URL inválida.',
    tamanhoMinimo: 'Use ao menos {tam} caracteres.',
    tamanhoMaximo: 'Use no máximo {tam} caracteres.',
    temNumero: 'Inclua ao menos um número.',
    temMaiuscula: 'Inclua ao menos uma letra maiúscula.',
    temEspecial: 'Inclua ao menos um caractere especial.',
    versao: 'Versão inválida.',
    cname: 'Nome inválido.',
    igualA: 'Os valores não conferem.',
};

/** Vazio: sem valor, texto só com espaços ou lista sem itens. */
export function campoVazio(valor: unknown): boolean {
    return (
        valor === null ||
        valor === undefined ||
        (Array.isArray(valor) && valor.length === 0) ||
        (typeof valor === 'string' && valor.trim().length === 0)
    );
}

const EMAIL = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,4}$/i;
const URL_VALIDA = /^(ftp|https?):\/\/[^\s$.?#].[^\s]*$/i;
const ESPECIAL = /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/;
const CNAME_INVALIDO = /[!@#$%^&*()_+=[\]{};':"\\|,.<>/?\s]/;
const VERSAO = /^(?!\.)(?!.*\.$)(?!.*\.\.)[\d.]+$/;

/** Cada regra devolve `true` quando o valor é INVÁLIDO para ela. */
const INVALIDAS: Record<CodigoDeErro, (valor: unknown, parametro: never) => boolean> = {
    obrigatorio: (v) => campoVazio(v),
    email: (v) => campoVazio(v) || !EMAIL.test(String(v)),
    cnpj: (v) => campoVazio(v) || !cnpjValido(String(v)),
    url: (v) => campoVazio(v) || !URL_VALIDA.test(String(v)),
    tamanhoMinimo: (v, tam: number) => !campoVazio(v) && String(v).length < tam,
    tamanhoMaximo: (v, tam: number) => !campoVazio(v) && String(v).length > tam,
    temNumero: (v) => !campoVazio(v) && !/\d/.test(String(v)),
    temMaiuscula: (v) => !campoVazio(v) && !/[A-Z]/.test(String(v)),
    temEspecial: (v) => !campoVazio(v) && !ESPECIAL.test(String(v)),
    versao: (v) => !campoVazio(v) && !VERSAO.test(String(v)),
    cname: (v) => !campoVazio(v) && CNAME_INVALIDO.test(String(v)),
    igualA: (v, outro: unknown) => v !== outro,
};

/**
 * Valida o campo `nome` de `valores` pelas `regras`, na ordem em que aparecem, e devolve o primeiro erro ou `null`.
 * Regra desligada (`false`, `0`, vazia ou ausente) é ignorada.
 */
export function validar(valores: Record<string, unknown>, nome: string, regras: RegrasDeCampo): ErroDeValidacao | null {
    const valor = valores[nome];
    for (const [chave, parametro] of Object.entries(regras)) {
        if (chave === 'name' || !parametro) continue;
        const codigo = chave as CodigoDeErro;
        const invalida = INVALIDAS[codigo];
        if (!invalida) continue;
        const alvo = codigo === 'igualA' ? valores[String(parametro)] : parametro;
        if ((invalida as (v: unknown, p: unknown) => boolean)(valor, alvo)) {
            const comTamanho = codigo === 'tamanhoMinimo' || codigo === 'tamanhoMaximo';
            return comTamanho ? { codigo, parametros: { tam: Number(parametro) } } : { codigo };
        }
    }
    return null;
}

/** Texto do erro, com `{tam}` trocado pelo valor. */
export function mensagemDeErro(erro: ErroDeValidacao, mensagens: Partial<MensagensDeValidacao> = {}): string {
    const texto = mensagens[erro.codigo] ?? MENSAGENS_VALIDACAO_PADRAO[erro.codigo];
    return erro.parametros ? texto.replace('{tam}', String(erro.parametros.tam)) : texto;
}
