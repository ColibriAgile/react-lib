// Gerado de src/ por scripts/gerar-js.mjs. Não edite: mude o src e rode `pnpm build:js`.
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useId } from 'react';
import { classes } from './classes.js';
import { Pairs } from './Page.js';
function Bloco({ titulo, nivel, className, children, }) {
    const id = useId();
    const Titulo = `h${nivel}`;
    return (_jsxs("section", { className: className, "aria-labelledby": id, children: [_jsx(Titulo, { className: "cm-record__title", id: id, children: titulo }), children] }));
}
/** Bloco da ficha: título sobre um divisor e os pares rótulo e valor (ou outro conteúdo). */
export function RecordBlock({ titulo, itens, children, largo = false, nivel = 3 }) {
    return (_jsx(Bloco, { titulo: titulo, nivel: nivel, className: largo ? 'cm-record__wide' : undefined, children: itens ? _jsx(Pairs, { itens: itens }) : children }));
}
/** Seção da largura toda no fim da ficha (`.cm-record__section`), separada dos blocos por um divisor. Vai em `secoes`. */
export function RecordSection({ titulo, children, nivel = 3 }) {
    return (_jsx(Bloco, { titulo: titulo, nivel: nivel, className: "cm-record__section cm-record__wide", children: children }));
}
/**
 * Ficha do registro do kit (`.cm-record`): o detalhe de um item da lista, só leitura. Blocos de pares rótulo e valor em
 * até 3 colunas (2 até 1100 px, 1 até 760 px), a mídia à direita e as seções da largura toda embaixo. Fica num painel
 * com recuo, como o formulário; `semPainel` tira o painel.
 *
 * ```tsx
 * <RecordView midia={{ titulo: 'Logo', conteudo: <img src={logo} alt="" /> }}>
 *     <RecordBlock titulo="Identificação" itens={[{ rotulo: 'CNPJ', valor: formatarCnpj(loja.cnpj), mono: true }]} />
 *     <RecordBlock titulo="Motivo da devolução" largo>{loja.motivoDevolucao}</RecordBlock>
 * </RecordView>
 * ```
 */
export function RecordView({ children, secoes, midia, semPainel = false, nivel = 3 }) {
    return (_jsxs("div", { className: classes('cm-record', !semPainel && 'cm-panel cr-ficha'), children: [_jsx("div", { className: "cm-record__data", children: children }), midia && (_jsx(Bloco, { titulo: midia.titulo, nivel: nivel, className: "cm-record__media", children: midia.conteudo })), secoes] }));
}
