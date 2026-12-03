/*
 * Formatos brasileiros dos contratos (contratos/admin e contratos/portal): o valor trafega sem máscara e a tela mostra
 * com máscara. CNPJ com 14 caracteres, telefone em E.164 (+55 e 10 ou 11 dígitos) e CEP com 8 dígitos.
 */

/** Só os dígitos do texto. */
export function soDigitos(texto: string): string {
    return texto.replace(/\D/g, '');
}

// ------------------------------------------------------------------------------------------------------------- CNPJ

/**
 * CNPJ sem máscara, como o usuário digitou ou colou: letras maiúsculas e dígitos, até 14. Desde julho de 2026 a Receita
 * emite CNPJ alfanumérico (IN RFB 2.229/2024): os 12 primeiros caracteres podem ter letras; os 2 últimos, os dígitos
 * verificadores, são sempre números.
 */
export function normalizarCnpj(texto: string): string {
    return texto
        .toUpperCase()
        .replace(/[^0-9A-Z]/g, '')
        .slice(0, 14);
}

/** CNPJ com a máscara `00.000.000/0000-00`, parcial enquanto o usuário digita. */
export function formatarCnpj(valor: string): string {
    const c = normalizarCnpj(valor);
    let saida = c.slice(0, 2);
    if (c.length > 2) saida += `.${c.slice(2, 5)}`;
    if (c.length > 5) saida += `.${c.slice(5, 8)}`;
    if (c.length > 8) saida += `/${c.slice(8, 12)}`;
    if (c.length > 12) saida += `-${c.slice(12, 14)}`;
    return saida;
}

/** Dígito verificador do CNPJ: módulo 11, com cada caractere valendo o código ASCII menos 48 (o dígito vale ele mesmo). */
function digitoVerificador(base: string): number {
    let soma = 0;
    let peso = 2;
    for (let i = base.length - 1; i >= 0; i--) {
        soma += (base.charCodeAt(i) - 48) * peso;
        peso = peso === 9 ? 2 : peso + 1;
    }
    const resto = soma % 11;
    return resto < 2 ? 0 : 11 - resto;
}

/** CNPJ completo e com os dígitos verificadores certos; aceita o numérico e o alfanumérico, com ou sem máscara. */
export function cnpjValido(valor: string): boolean {
    const c = normalizarCnpj(valor);
    if (!/^[0-9A-Z]{12}\d{2}$/.test(c)) return false;
    if (/^(.)\1{13}$/.test(c)) return false;
    const primeiro = digitoVerificador(c.slice(0, 12));
    const segundo = digitoVerificador(c.slice(0, 12) + primeiro);
    return c.endsWith(`${primeiro}${segundo}`);
}

// --------------------------------------------------------------------------------------------------------- Telefone

/**
 * Telefone brasileiro em E.164 (`+55` e o DDD com o número), a partir do que o usuário digitou ou colou. Aceita o texto
 * com ou sem o `+55`. Sem nenhum dígito, devolve texto vazio. Enquanto o número está incompleto, o resultado também
 * fica incompleto: quem valida é o `telefoneValido`.
 */
export function normalizarTelefone(texto: string): string {
    let digitos = soDigitos(texto);
    if (digitos.length > 11 && digitos.startsWith('55')) digitos = digitos.slice(2);
    digitos = digitos.slice(0, 11);
    return digitos === '' ? '' : `+55${digitos}`;
}

/** DDD e número do telefone em E.164, sem o `+55`; outro país fica como veio. */
function nacional(valor: string): string | null {
    if (valor === '') return '';
    if (!valor.startsWith('+')) return soDigitos(valor).slice(0, 11);
    return valor.startsWith('+55') ? soDigitos(valor.slice(3)).slice(0, 11) : null;
}

/**
 * Telefone com a máscara `(11) 3456-7890` ou `(11) 93456-7890`, parcial enquanto o usuário digita. Recebe o valor em
 * E.164; um número de outro país volta como veio.
 */
export function formatarTelefone(valor: string): string {
    const d = nacional(valor);
    if (d === null) return valor;
    if (d.length === 0) return '';
    if (d.length <= 2) return `(${d}`;
    const ddd = `(${d.slice(0, 2)}) `;
    const numero = d.slice(2);
    const corte = numero.length > 8 ? 5 : 4;
    return numero.length <= corte ? ddd + numero : `${ddd}${numero.slice(0, corte)}-${numero.slice(corte)}`;
}

/** Telefone brasileiro completo em E.164: DDD sem zero e número fixo (8 dígitos) ou celular (9 dígitos, começa com 9). */
export function telefoneValido(valor: string): boolean {
    return /^\+55[1-9][1-9](?:[2-8]\d{7}|9\d{8})$/.test(valor);
}

// -------------------------------------------------------------------------------------------------------------- CEP

/** CEP sem máscara: só os dígitos, até 8. */
export function normalizarCep(texto: string): string {
    return soDigitos(texto).slice(0, 8);
}

/** CEP com a máscara `00000-000`, parcial enquanto o usuário digita. */
export function formatarCep(valor: string): string {
    const c = normalizarCep(valor);
    return c.length > 5 ? `${c.slice(0, 5)}-${c.slice(5)}` : c;
}

/** CEP completo, com 8 dígitos. */
export function cepValido(valor: string): boolean {
    return /^\d{8}$/.test(valor);
}

// ---------------------------------------------------------------------------------------------------------- Dinheiro

/** Dígitos que o campo de dinheiro aceita: até R$ 9.999.999,99. */
const MAXIMO_DIGITOS_CENTAVOS = 9;

export interface OpcoesDinheiro {
    /** Idioma da formatação; `pt-BR` por padrão (R$ 1.234,56). */
    idioma?: string;
    /** Moeda ISO 4217; os contratos só têm real. */
    moeda?: string;
    /** Sem o símbolo da moeda (`1.234,56`), como no campo, que mostra o "R$" ao lado. */
    simbolo?: boolean;
}

/**
 * Valor em centavos, o formato dos campos `...Centavos` dos contratos, para mostrar na tela (ex.: `5490` vira
 * `R$ 54,90`, com espaço sem quebra depois do símbolo).
 */
export function formatarCentavos(
    centavos: number,
    { idioma = 'pt-BR', moeda = 'BRL', simbolo = true }: OpcoesDinheiro = {},
): string {
    const formato = simbolo
        ? new Intl.NumberFormat(idioma, { style: 'currency', currency: moeda })
        : new Intl.NumberFormat(idioma, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return formato.format(centavos / 100);
}

/**
 * Centavos a partir do que o usuário digitou no campo, como numa caixa registradora: cada dígito entra pela direita
 * (`5` é R$ 0,05; `5490` é R$ 54,90). Colar `54,90` ou `R$ 54,90` também dá `5490`. Sem nenhum dígito, `null`.
 */
export function normalizarCentavos(texto: string): number | null {
    const digitos = soDigitos(texto).replace(/^0+(?=\d)/, '');
    if (digitos === '') return null;
    return Number(digitos.slice(0, MAXIMO_DIGITOS_CENTAVOS));
}

/**
 * Hora digitada no formato do contrato (`HH:MM`, 24 horas), parcial enquanto o usuário digita: `18` fica `18`, `183`
 * vira `18:3` e `1830` vira `18:30`. Colar `18h30` ou `18:30` também funciona.
 */
export function normalizarHora(texto: string): string {
    const digitos = soDigitos(texto).slice(0, 4);
    return digitos.length > 2 ? `${digitos.slice(0, 2)}:${digitos.slice(2)}` : digitos;
}

/** Hora completa e válida no formato do contrato (`HH:MM`, de `00:00` a `23:59`), como o `pattern` do `Turno`. */
export function horaValida(valor: string): boolean {
    return /^([01]\d|2[0-3]):[0-5]\d$/.test(valor);
}
