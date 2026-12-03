// Gerado de src/ por scripts/gerar-js.mjs. Não edite: mude o src e rode `pnpm build:js`.
'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useId, useState } from 'react';
import { Button } from './Button.js';
import { classes } from './classes.js';
export const LIMITES_IMAGEM_PADRAO = {
    tipos: ['image/jpeg', 'image/png', 'image/webp'],
    bytesMaximos: 5 * 1024 * 1024,
    larguraMinima: 800,
    alturaMinima: 600,
};
export const TEXTOS_IMAGEM_PADRAO = {
    escolher: 'Escolha ou solte uma imagem aqui',
    trocar: 'Escolha ou solte outra imagem para trocar',
    enviando: 'Enviando a imagem…',
    verificando: 'Conferindo a imagem…',
    limites: (l) => `${l.formatos}, a partir de ${l.minimo} e até ${l.megabytes} MB.`,
    botao: 'Escolher',
    previa: 'Imagem atual',
    remover: 'Remover',
    tipo: (l) => `Use uma imagem ${l.formatos}.`,
    tamanho: (megabytes, l) => `A imagem tem ${megabytes} MB; o máximo é ${l.megabytes} MB.`,
    dimensoes: (largura, altura, l) => `A imagem tem ${largura} × ${altura} px; o mínimo é ${l.minimo}.`,
    ilegivel: 'Não deu para abrir a imagem. Confira o arquivo e tente de novo.',
};
const NOMES_DOS_TIPOS = {
    'image/jpeg': 'JPG',
    'image/png': 'PNG',
    'image/webp': 'WebP',
    'image/gif': 'GIF',
    'image/avif': 'AVIF',
    'image/svg+xml': 'SVG',
};
/** Os limites em texto: "JPG, PNG ou WebP", "5" (MB) e "800 × 600 px". */
export function limitesEmTexto(limites, idioma = 'pt-BR') {
    const nomes = limites.tipos.map((tipo) => NOMES_DOS_TIPOS[tipo] ?? tipo.replace(/^image\//, '').toUpperCase());
    const formatos = new Intl.ListFormat(idioma, { type: 'disjunction' }).format(nomes);
    const megabytes = new Intl.NumberFormat(idioma, { maximumFractionDigits: 1 }).format(limites.bytesMaximos / 1024 / 1024);
    return { formatos, megabytes, minimo: `${limites.larguraMinima} × ${limites.alturaMinima} px` };
}
/** Largura e altura da imagem, lidas no navegador antes de enviar. */
export async function lerDimensoesDaImagem(arquivo) {
    if (typeof createImageBitmap === 'function') {
        const bitmap = await createImageBitmap(arquivo);
        const dimensoes = { largura: bitmap.width, altura: bitmap.height };
        bitmap.close();
        return dimensoes;
    }
    const endereco = URL.createObjectURL(arquivo);
    try {
        return await new Promise((resolver, rejeitar) => {
            const imagem = new Image();
            imagem.onload = () => resolver({ largura: imagem.naturalWidth, altura: imagem.naturalHeight });
            imagem.onerror = () => rejeitar(new Error('Imagem ilegível'));
            imagem.src = endereco;
        });
    }
    finally {
        URL.revokeObjectURL(endereco);
    }
}
/**
 * Confere o arquivo antes do envio, com as regras da API: o formato, o tamanho e as dimensões mínimas. Devolve a
 * mensagem do primeiro problema, ou `undefined`. A API confere de novo e pode recusar depois, no processamento.
 */
export async function validarImagem(arquivo, { limites = LIMITES_IMAGEM_PADRAO, textos, lerDimensoes = lerDimensoesDaImagem, idioma = 'pt-BR', } = {}) {
    const t = { ...TEXTOS_IMAGEM_PADRAO, ...textos };
    const emTexto = limitesEmTexto(limites, idioma);
    if (!limites.tipos.includes(arquivo.type))
        return t.tipo(emTexto);
    if (arquivo.size > limites.bytesMaximos) {
        const megabytes = new Intl.NumberFormat(idioma, { maximumFractionDigits: 1 }).format(arquivo.size / 1024 / 1024);
        return t.tamanho(megabytes, emTexto);
    }
    let dimensoes;
    try {
        dimensoes = await lerDimensoes(arquivo);
    }
    catch {
        return t.ilegivel;
    }
    if (dimensoes.largura < limites.larguraMinima || dimensoes.altura < limites.alturaMinima) {
        return t.dimensoes(dimensoes.largura, dimensoes.altura, emTexto);
    }
    return undefined;
}
/**
 * Campo de imagem: a imagem atual com a situação e o detalhe que o app passar, e a área de soltar do kit
 * (`.cm-import`), que também abre o seletor de arquivo. O arquivo é conferido antes de chegar ao app, com os `limites`
 * da API, para a pessoa não esperar o envio para saber que a foto é pequena demais.
 */
export function ImageUpload({ rotulo, imagem, aoEscolher, aoRemover, enviando = false, erro, desabilitado = false, limites = LIMITES_IMAGEM_PADRAO, textos, lerDimensoes, idioma, }) {
    const t = { ...TEXTOS_IMAGEM_PADRAO, ...textos };
    const id = useId();
    const [sobre, setSobre] = useState(false);
    const [verificando, setVerificando] = useState(false);
    const [erroLocal, setErroLocal] = useState();
    const ocupado = enviando || verificando || desabilitado;
    const mensagem = erroLocal ?? erro;
    async function receber(arquivo) {
        if (!arquivo || ocupado)
            return;
        setErroLocal(undefined);
        setVerificando(true);
        const problema = await validarImagem(arquivo, { limites, textos, lerDimensoes, idioma });
        setVerificando(false);
        if (problema)
            setErroLocal(problema);
        else
            aoEscolher(arquivo);
    }
    function aoSelecionar(evento) {
        const arquivo = evento.target.files?.[0];
        evento.target.value = '';
        void receber(arquivo);
    }
    function aoPassar(evento) {
        evento.preventDefault();
        if (!ocupado)
            setSobre(true);
    }
    function aoSoltar(evento) {
        evento.preventDefault();
        setSobre(false);
        void receber(evento.dataTransfer?.files?.[0]);
    }
    let principal = imagem ? t.trocar : t.escolher;
    if (verificando)
        principal = t.verificando;
    if (enviando)
        principal = t.enviando;
    return (_jsxs("div", { className: classes('cm-field', 'cr-imagem', mensagem && 'is-invalid'), role: "group", "aria-labelledby": `${id}-rotulo`, children: [_jsx("span", { className: "cm-field__label", id: `${id}-rotulo`, children: rotulo }), imagem && (_jsxs("div", { className: "cr-imagem__atual", children: [imagem.url ? (_jsx("img", { className: "cr-imagem__previa", src: imagem.url, alt: t.previa, width: 96, height: 96 })) : (_jsx("span", { className: "cr-imagem__previa cr-imagem__previa--vazia", children: _jsx("i", { className: "bi bi-image", "aria-hidden": "true" }) })), (imagem.situacao || imagem.detalhe) && (_jsxs("div", { className: "cr-imagem__situacao", children: [imagem.situacao, imagem.detalhe && _jsx("span", { className: "cr-imagem__detalhe", children: imagem.detalhe })] })), aoRemover && (_jsx(Button, { variante: "perigoTexto", tamanho: "pequeno", disabled: ocupado, onClick: aoRemover, children: t.remover }))] })), _jsxs("label", { className: classes('cm-import', 'cr-import', sobre && 'is-over', ocupado && 'is-busy'), onDragOver: aoPassar, onDragLeave: () => setSobre(false), onDrop: aoSoltar, children: [_jsx("i", { className: classes('bi', ocupado ? 'bi-hourglass-split' : 'bi-image'), "aria-hidden": "true" }), _jsxs("span", { className: "cm-import__text", children: [_jsx("strong", { children: principal }), _jsx("span", { children: t.limites(limitesEmTexto(limites, idioma)) })] }), _jsx("span", { className: "cm-btn cm-btn--sm", "aria-hidden": "true", children: t.botao }), _jsx("input", { type: "file", className: "cr-oculto", accept: limites.tipos.join(','), disabled: ocupado, "aria-describedby": mensagem ? `${id}-erro` : undefined, "aria-invalid": mensagem ? true : undefined, onChange: aoSelecionar })] }), _jsx("span", { className: "cr-oculto", role: "status", children: verificando || enviando ? principal : '' }), mensagem && (_jsx("div", { className: "cm-field__error", id: `${id}-erro`, role: "alert", children: _jsx("span", { children: mensagem }) }))] }));
}
