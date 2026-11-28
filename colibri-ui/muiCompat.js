// Ponte entre o MUI 5 e o MUI 9 para as props que o 9 removeu (InputProps, inputProps, PaperProps,
// TransitionProps). O react-lib é compartilhado: sistemas no MUI 5 e no 9 usam as mesmas peças, então cada
// peça pede aqui a forma certa para a versão instalada. Quando todos estiverem no 9, apague este arquivo e
// use `slotProps` direto.
import { version } from "@mui/material/version";

const maior = Number(String(version || "5").split(".")[0]) || 5;
const novo = maior >= 6;

// TextField: `input` é o InputBase (adornos), `htmlInput` é o <input> nativo.
export function propsCampo({ input, htmlInput } = {}) {
    if (novo) {
        const slotProps = {};
        if (input) slotProps.input = input;
        if (htmlInput) slotProps.htmlInput = htmlInput;
        return { slotProps };
    }
    const props = {};
    if (input) props.InputProps = input;
    if (htmlInput) props.inputProps = htmlInput;
    return props;
}

// Dialog: `paper` é o painel, `transition` a transição de entrada/saída.
export function propsDialogo({ paper, transition } = {}) {
    if (novo) {
        const slotProps = {};
        if (paper) slotProps.paper = paper;
        if (transition) slotProps.transition = transition;
        return { slotProps };
    }
    const props = {};
    if (paper) props.PaperProps = paper;
    if (transition) props.TransitionProps = transition;
    return props;
}
