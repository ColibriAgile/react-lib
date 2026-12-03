// Gerado de src/ por scripts/gerar-js.mjs. Não edite: mude o src e rode `pnpm build:js`.
import { jsx as _jsx } from "react/jsx-runtime";
import { forwardRef } from 'react';
import { classes } from './classes.js';
import { Input, InputGroup } from './Form.js';
import { formatarCentavos, formatarCep, formatarCnpj, formatarTelefone, normalizarCentavos, normalizarCep, normalizarCnpj, normalizarHora, normalizarTelefone, soDigitos, } from './formatos.js';
/**
 * Campo do kit em fonte mono que mostra o valor com a máscara e devolve sem ela. Sem `maxLength`: colar um texto com
 * pontuação a mais (ex.: `+55 (11) 93456-7890`) não pode ser cortado antes da normalização, que já limita o tamanho.
 */
const CampoComMascara = forwardRef(function CampoComMascara({ valor, aoMudar, formatar, normalizar, ...props }, ref) {
    function mudar(evento) {
        aoMudar(normalizar(evento.target.value));
    }
    return _jsx(Input, { ref: ref, ...props, type: "text", mono: true, value: formatar(valor), onChange: mudar });
});
/**
 * CNPJ com a máscara `00.000.000/0000-00`; o valor sai com os 14 caracteres, sem pontuação. Aceita o CNPJ alfanumérico
 * (letras nos 12 primeiros, em maiúsculas). Confira com `cnpjValido` antes de enviar.
 */
export const CnpjInput = forwardRef(function CnpjInput(props, ref) {
    return (_jsx(CampoComMascara, { ref: ref, autoComplete: "off", autoCapitalize: "characters", ...props, formatar: formatarCnpj, normalizar: normalizarCnpj }));
});
/**
 * Telefone com a máscara `(11) 3456-7890` ou `(11) 93456-7890`; o valor sai em E.164 (`+551134567890`). Colar com `+55`
 * também funciona. Confira com `telefoneValido` antes de enviar.
 */
export const TelefoneInput = forwardRef(function TelefoneInput(props, ref) {
    return (_jsx(CampoComMascara, { ref: ref, autoComplete: "tel-national", ...props, inputMode: "tel", formatar: formatarTelefone, normalizar: normalizarTelefone }));
});
/** CEP com a máscara `00000-000`; o valor sai com os 8 dígitos. Confira com `cepValido` antes de enviar. */
export const CepInput = forwardRef(function CepInput(props, ref) {
    return (_jsx(CampoComMascara, { ref: ref, autoComplete: "postal-code", ...props, inputMode: "numeric", formatar: formatarCep, normalizar: normalizarCep }));
});
/**
 * Hora em 24 horas (`HH:MM`), como os turnos do contrato: os dois pontos entram sozinhos (`1830` vira `18:30`). Campo
 * de texto, e não `type="time"`, que mostra AM/PM conforme o idioma do navegador e muda de cara em cada um. Confira com
 * `horaValida` antes de enviar.
 */
export const TimeInput = forwardRef(function TimeInput(props, ref) {
    return (_jsx(CampoComMascara, { ref: ref, autoComplete: "off", placeholder: "00:00", ...props, inputMode: "numeric", className: classes('cr-hora', props.className), formatar: normalizarHora, normalizar: normalizarHora }));
});
/**
 * Código de uso único do app autenticador (ex.: `482913`): só dígitos, até o tamanho do código. Colar `482 913` também
 * funciona. Com `autocomplete="one-time-code"`, o celular sugere o código.
 */
export const OneTimeCodeInput = forwardRef(function OneTimeCodeInput({ digitos = 6, ...props }, ref) {
    function normalizar(texto) {
        return soDigitos(texto).slice(0, digitos);
    }
    return (_jsx(CampoComMascara, { ref: ref, autoComplete: "one-time-code", ...props, inputMode: "numeric", formatar: normalizar, normalizar: normalizar }));
});
/**
 * Dinheiro em centavos, com o "R$" unido ao campo (`InputGroup`). Os dígitos entram pela direita, como numa caixa
 * registradora: digitar `5490` mostra `54,90` e devolve `5490`. Apagar tudo devolve `null`, que é diferente de zero
 * (ex.: sem pedido mínimo e pedido mínimo de R$ 0,00). Como os outros campos com máscara, aceita `ref`.
 */
export const CentavosInput = forwardRef(function CentavosInput({ valor, aoMudar, prefixo = 'R$', idioma, ...props }, ref) {
    const texto = valor === null ? '' : formatarCentavos(valor, { idioma, simbolo: false });
    function mudar(evento) {
        const digitado = evento.target.value;
        let novo = normalizarCentavos(digitado);
        // Apagar a vírgula, o ponto ou um zero à esquerda não muda o número: aí o apagar tira o último dígito, e
        // apagar o zero que sobrou esvazia o campo.
        if (valor !== null && novo === valor && digitado.length < texto.length) {
            novo = valor === 0 ? null : Math.floor(valor / 10);
        }
        aoMudar(novo);
    }
    return (_jsx(InputGroup, { prefixo: prefixo, children: _jsx(Input, { ref: ref, autoComplete: "off", ...props, type: "text", inputMode: "numeric", mono: true, value: texto, onChange: mudar }) }));
});
