import { forwardRef, type ChangeEvent, type ReactNode } from 'react';

import { classes } from './classes';
import { Input, InputGroup, type InputProps } from './Form';
import {
    formatarCentavos,
    formatarCep,
    formatarCnpj,
    formatarTelefone,
    normalizarCentavos,
    normalizarCep,
    normalizarCnpj,
    normalizarHora,
    normalizarTelefone,
    soDigitos,
} from './formatos';

export interface MaskedInputProps extends Omit<
    InputProps,
    'value' | 'defaultValue' | 'onChange' | 'type' | 'inputMode' | 'maxLength' | 'mono'
> {
    /** Valor no formato do contrato, sem máscara (ex.: `12345678000190`, `+551134567890`, `01419001`). */
    valor: string;
    /** Recebe o valor no formato do contrato a cada tecla, ainda incompleto enquanto o usuário digita. */
    aoMudar: (valor: string) => void;
}

interface CampoComMascaraProps extends MaskedInputProps {
    formatar: (valor: string) => string;
    normalizar: (texto: string) => string;
    inputMode?: InputProps['inputMode'];
}

/**
 * Campo do kit em fonte mono que mostra o valor com a máscara e devolve sem ela. Sem `maxLength`: colar um texto com
 * pontuação a mais (ex.: `+55 (11) 93456-7890`) não pode ser cortado antes da normalização, que já limita o tamanho.
 */
const CampoComMascara = forwardRef<HTMLInputElement, CampoComMascaraProps>(function CampoComMascara(
    { valor, aoMudar, formatar, normalizar, ...props },
    ref,
) {
    function mudar(evento: ChangeEvent<HTMLInputElement>) {
        aoMudar(normalizar(evento.target.value));
    }
    return <Input ref={ref} {...props} type="text" mono value={formatar(valor)} onChange={mudar} />;
});

/**
 * CNPJ com a máscara `00.000.000/0000-00`; o valor sai com os 14 caracteres, sem pontuação. Aceita o CNPJ alfanumérico
 * (letras nos 12 primeiros, em maiúsculas). Confira com `cnpjValido` antes de enviar.
 */
export const CnpjInput = forwardRef<HTMLInputElement, MaskedInputProps>(function CnpjInput(props, ref) {
    return (
        <CampoComMascara
            ref={ref}
            autoComplete="off"
            autoCapitalize="characters"
            {...props}
            formatar={formatarCnpj}
            normalizar={normalizarCnpj}
        />
    );
});

/**
 * Telefone com a máscara `(11) 3456-7890` ou `(11) 93456-7890`; o valor sai em E.164 (`+551134567890`). Colar com `+55`
 * também funciona. Confira com `telefoneValido` antes de enviar.
 */
export const TelefoneInput = forwardRef<HTMLInputElement, MaskedInputProps>(function TelefoneInput(props, ref) {
    return (
        <CampoComMascara
            ref={ref}
            autoComplete="tel-national"
            {...props}
            inputMode="tel"
            formatar={formatarTelefone}
            normalizar={normalizarTelefone}
        />
    );
});

/** CEP com a máscara `00000-000`; o valor sai com os 8 dígitos. Confira com `cepValido` antes de enviar. */
export const CepInput = forwardRef<HTMLInputElement, MaskedInputProps>(function CepInput(props, ref) {
    return (
        <CampoComMascara
            ref={ref}
            autoComplete="postal-code"
            {...props}
            inputMode="numeric"
            formatar={formatarCep}
            normalizar={normalizarCep}
        />
    );
});

/**
 * Hora em 24 horas (`HH:MM`), como os turnos do contrato: os dois pontos entram sozinhos (`1830` vira `18:30`). Campo
 * de texto, e não `type="time"`, que mostra AM/PM conforme o idioma do navegador e muda de cara em cada um. Confira com
 * `horaValida` antes de enviar.
 */
export const TimeInput = forwardRef<HTMLInputElement, MaskedInputProps>(function TimeInput(props, ref) {
    return (
        <CampoComMascara
            ref={ref}
            autoComplete="off"
            placeholder="00:00"
            {...props}
            inputMode="numeric"
            className={classes('cr-hora', props.className)}
            formatar={normalizarHora}
            normalizar={normalizarHora}
        />
    );
});

export interface OneTimeCodeInputProps extends MaskedInputProps {
    /** Quantos dígitos o código tem; os 6 do app autenticador por padrão. */
    digitos?: number;
}

/**
 * Código de uso único do app autenticador (ex.: `482913`): só dígitos, até o tamanho do código. Colar `482 913` também
 * funciona. Com `autocomplete="one-time-code"`, o celular sugere o código.
 */
export const OneTimeCodeInput = forwardRef<HTMLInputElement, OneTimeCodeInputProps>(function OneTimeCodeInput(
    { digitos = 6, ...props },
    ref,
) {
    function normalizar(texto: string) {
        return soDigitos(texto).slice(0, digitos);
    }
    return (
        <CampoComMascara
            ref={ref}
            autoComplete="one-time-code"
            {...props}
            inputMode="numeric"
            formatar={normalizar}
            normalizar={normalizar}
        />
    );
});

export interface CentavosInputProps extends Omit<
    InputProps,
    'value' | 'defaultValue' | 'onChange' | 'type' | 'inputMode' | 'maxLength' | 'mono'
> {
    /** Valor em centavos, como nos campos `...Centavos` dos contratos; `null` com o campo vazio. */
    valor: number | null;
    aoMudar: (centavos: number | null) => void;
    /** Antes do campo; "R$" por padrão. */
    prefixo?: ReactNode;
    /** Idioma da formatação (separador de milhar e de decimais). */
    idioma?: string;
}

/**
 * Dinheiro em centavos, com o "R$" unido ao campo (`InputGroup`). Os dígitos entram pela direita, como numa caixa
 * registradora: digitar `5490` mostra `54,90` e devolve `5490`. Apagar tudo devolve `null`, que é diferente de zero
 * (ex.: sem pedido mínimo e pedido mínimo de R$ 0,00). Como os outros campos com máscara, aceita `ref`.
 */
export const CentavosInput = forwardRef<HTMLInputElement, CentavosInputProps>(function CentavosInput(
    { valor, aoMudar, prefixo = 'R$', idioma, ...props },
    ref,
) {
    const texto = valor === null ? '' : formatarCentavos(valor, { idioma, simbolo: false });

    function mudar(evento: ChangeEvent<HTMLInputElement>) {
        const digitado = evento.target.value;
        let novo = normalizarCentavos(digitado);
        // Apagar a vírgula, o ponto ou um zero à esquerda não muda o número: aí o apagar tira o último dígito, e
        // apagar o zero que sobrou esvazia o campo.
        if (valor !== null && novo === valor && digitado.length < texto.length) {
            novo = valor === 0 ? null : Math.floor(valor / 10);
        }
        aoMudar(novo);
    }

    return (
        <InputGroup prefixo={prefixo}>
            <Input
                ref={ref}
                autoComplete="off"
                {...props}
                type="text"
                inputMode="numeric"
                mono
                value={texto}
                onChange={mudar}
            />
        </InputGroup>
    );
});
