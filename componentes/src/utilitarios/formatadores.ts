/*
 * Formatadores de texto, data e número dos apps, em pt-BR e sem biblioteca externa (nem moment, nem uuid, nem latinize).
 * CNPJ, telefone, CEP, hora e dinheiro em centavos ficam em `formatos.ts`; o que o app já tem lá não se repete aqui.
 */

export type ValorDeData = string | number | Date;

export interface OpcoesDeData {
    /** Fuso IANA em que a data aparece (ex.: `America/Manaus`, `UTC`). Sem ele, o fuso do navegador. */
    fusoHorario?: string;
}

const SO_DATA = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Texto só com data (`2021-01-01`) vale no dia dele, no fuso de quem vê; o `Date` o leria como meia-noite UTC. */
function paraData(valor: ValorDeData): Date {
    if (typeof valor === 'string') {
        const [, ano, mes, dia] = SO_DATA.exec(valor) ?? [];
        if (ano && mes && dia) return new Date(Number(ano), Number(mes) - 1, Number(dia));
    }
    return new Date(valor);
}

function partes(valor: ValorDeData, { fusoHorario }: OpcoesDeData, comHora: boolean, comSegundos: boolean) {
    const data = paraData(valor);
    if (Number.isNaN(data.getTime())) return null;
    const formato = new Intl.DateTimeFormat('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        ...(comHora ? { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' as const } : {}),
        ...(comSegundos ? { second: '2-digit' } : {}),
        timeZone: fusoHorario,
    });
    const mapa: Record<string, string> = {};
    for (const parte of formato.formatToParts(data)) mapa[parte.type] = parte.value;
    return mapa;
}

/** `01/01/2021`. Vazio (`''`, `null`, `undefined`) ou data inválida devolve `null`. */
export function formatarDataBR(valor: ValorDeData | null | undefined, opcoes: OpcoesDeData = {}): string | null {
    if (valor === null || valor === undefined || valor === '') return null;
    const p = partes(valor, opcoes, false, false);
    return p ? `${p.day}/${p.month}/${p.year}` : null;
}

/** `01/01/2021 00:00`. Vazio ou data inválida devolve `null`. */
export function formatarDataHoraBR(valor: ValorDeData | null | undefined, opcoes: OpcoesDeData = {}): string | null {
    if (valor === null || valor === undefined || valor === '') return null;
    const p = partes(valor, opcoes, true, false);
    return p ? `${p.day}/${p.month}/${p.year} ${p.hour}:${p.minute}` : null;
}

/** `01/01/2021 00:00:00`. Vazio ou data inválida devolve `null`. */
export function formatarDataHoraSegundosBR(
    valor: ValorDeData | null | undefined,
    opcoes: OpcoesDeData = {},
): string | null {
    if (valor === null || valor === undefined || valor === '') return null;
    const p = partes(valor, opcoes, true, true);
    return p ? `${p.day}/${p.month}/${p.year} ${p.hour}:${p.minute}:${p.second}` : null;
}

/** Agrupa os caracteres de `tamanho` em `tamanho` com hífen, em maiúsculas (`abcdefgh` com 4 vira `ABCD-EFGH`). */
export function agruparComHifen(valor: string | null | undefined, tamanho: number): string {
    if (!valor) return '';
    const grupos: string[] = [];
    const texto = valor.toUpperCase();
    for (let i = 0; i < texto.length; i += tamanho) grupos.push(texto.slice(i, i + tamanho));
    return grupos.join('-');
}

/** Id de instalação do Colibri em grupos de 4 (`ABCD-EFGH-IJKL`). */
export function formatarIdInstalacao(valor: string | null | undefined): string {
    return agruparComHifen(valor, 4);
}

/** Código de ativação do Colibri em grupos de 3 (`ABC-DEF-GHI`). */
export function formatarCodigoAtivacao(valor: string | null | undefined): string {
    return agruparComHifen(valor, 3);
}

/** Valor em reais com o símbolo (`R$ 1.234,56`). */
export function formatarPreco(valor: number): string {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor);
}

/** Valor em reais sem o símbolo, de 0 a 2 casas (`1.234,5`). */
export function formatarPrecoSemMoeda(valor: number): string {
    return new Intl.NumberFormat('pt-BR', {
        style: 'decimal',
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
    }).format(valor);
}

/** Como `formatarPreco`, mas o zero aparece só como `0`. */
export function formatarPrecoZero(valor: number): string {
    return valor === 0 ? '0' : formatarPreco(valor);
}

/** Quantidade de 0 a 4 casas (`1.234,5678`). */
export function formatarQuantidade(valor: number): string {
    return new Intl.NumberFormat('pt-BR', {
        style: 'decimal',
        minimumFractionDigits: 0,
        maximumFractionDigits: 4,
    }).format(valor);
}

/** Arredonda para `casas` casas decimais sem o erro de ponto flutuante (`1.005` com 2 casas dá `1.01`). */
export function arredondar(numero: number, casas: number): number {
    return Number(`${Math.round(Number(`${numero}e${casas}`))}e-${casas}`);
}

const LETRAS_ESPECIAIS: Record<string, string> = { ß: 'ss', æ: 'ae', œ: 'oe', ø: 'o', đ: 'd', ł: 'l', ð: 'd', þ: 'th' };

/** Texto sem acento, em minúsculas e sem espaço nas pontas, para busca e ordenação. Vazio devolve `''`. */
export function semAcento(texto: string | null | undefined): string {
    if (!texto) return '';
    return texto
        .trim()
        .normalize('NFD')
        .replace(/\p{M}/gu, '')
        .toLowerCase()
        .replace(/[ßæœøđłðþ]/g, (letra) => LETRAS_ESPECIAIS[letra] ?? letra);
}

/** Identificador curto aleatório (8 caracteres hexadecimais), para chaves de lista e ids de campo. Não é secreto. */
export function idCurto(): string {
    const c = globalThis.crypto;
    if (typeof c?.randomUUID === 'function') return c.randomUUID().slice(0, 8);
    const bytes = new Uint8Array(4);
    if (typeof c?.getRandomValues === 'function') c.getRandomValues(bytes);
    else for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}
