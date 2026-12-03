// Gerado de src/ por scripts/gerar-js.mjs. Não edite: mude o src e rode `pnpm build:js`.
'use client';
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { classes } from './classes.js';
export const TEXTOS_COPIAR_PADRAO = {
    copiar: 'Copiar',
    copiado: 'Copiado',
    falhou: 'Selecione e copie',
};
const ICONES = {
    parado: 'bi-copy',
    copiado: 'bi-check2',
    falhou: 'bi-exclamation-triangle',
};
/** Quanto tempo o botão mostra "Copiado" antes de voltar. */
const DURACAO_MS = 2000;
/**
 * Copia um texto para a área de transferência: o botão troca para "Copiado" por 2 segundos e o leitor de tela anuncia.
 * Se o navegador não deixar copiar, o botão diz para copiar à mão, e o texto ao lado precisa estar à vista para isso.
 */
export function CopyButton({ texto, variante = 'botao', textos, aoCopiar }) {
    const t = { ...TEXTOS_COPIAR_PADRAO, ...textos };
    const [estado, setEstado] = useState('parado');
    useEffect(() => {
        if (estado === 'parado')
            return;
        const espera = setTimeout(() => setEstado('parado'), DURACAO_MS);
        return () => clearTimeout(espera);
    }, [estado]);
    async function copiar() {
        try {
            await navigator.clipboard.writeText(texto);
            setEstado('copiado');
            aoCopiar?.();
        }
        catch {
            setEstado('falhou');
        }
    }
    const rotulo = { parado: t.copiar, copiado: t.copiado, falhou: t.falhou }[estado];
    const icone = _jsx("i", { className: `bi ${ICONES[estado]}`, "aria-hidden": "true" });
    return (_jsxs(_Fragment, { children: [variante === 'icone' ? (_jsx("button", { type: "button", className: "cm-icon-btn", title: rotulo, "aria-label": rotulo, onClick: copiar, children: icone })) : (_jsxs("button", { type: "button", className: "cm-btn cm-btn--sm cr-copiar", onClick: copiar, children: [icone, rotulo] })), _jsx("span", { className: "cr-oculto", role: "status", children: estado === 'parado' ? '' : rotulo })] }));
}
/**
 * Valor para copiar (`.cm-code`) com o botão de copiar ao lado: o segredo do app autenticador, a chave de uma
 * integração, o endereço de um webhook. O valor é todo selecionado com um clique, para copiar à mão se preciso.
 */
export function CopyableCode({ valor, copiar, textos, umaLinha = false }) {
    return (_jsxs("div", { className: "cr-copiavel", children: [_jsx("code", { className: classes('cm-code', umaLinha && 'cr-copiavel__linha'), children: valor }), _jsx(CopyButton, { texto: copiar ?? valor, textos: textos })] }));
}
