import { useId, type ElementType, type ReactNode } from 'react';

import { classes } from './classes';
import { Pairs, type PairsProps } from './Page';

export interface RecordViewProps {
    /** Os blocos (`RecordBlock`), em até 3 colunas. */
    children: ReactNode;
    /** Seções da largura toda (`RecordSection`), abaixo dos blocos e da mídia. */
    secoes?: ReactNode;
    /** Coluna da direita (`.cm-record__media`), com a imagem do registro (ex.: o logo da loja). */
    midia?: { titulo: string; conteudo: ReactNode };
    /** Sem o painel em volta, para usar dentro de outra superfície (gaveta, diálogo ou outro painel). */
    semPainel?: boolean;
    /** Nível dos títulos dos blocos e da mídia; 3 por padrão (o 2 é o título da seção da página). */
    nivel?: 2 | 3 | 4;
}

export interface RecordBlockProps {
    titulo: string;
    /** Pares rótulo e valor (`Pairs`). Sem eles, o bloco mostra o `children` (ex.: um texto, uma lista de etiquetas). */
    itens?: PairsProps['itens'];
    children?: ReactNode;
    /** Ocupa a largura toda das colunas de dados (`.cm-record__wide`), para um texto longo como o motivo. */
    largo?: boolean;
    nivel?: 2 | 3 | 4;
}

export interface RecordSectionProps {
    titulo: string;
    /** Conteúdo da largura toda, abaixo dos blocos e da mídia (ex.: uma tabela de itens do registro). */
    children: ReactNode;
    nivel?: 2 | 3 | 4;
}

function Bloco({
    titulo,
    nivel,
    className,
    children,
}: {
    titulo: string;
    nivel: 2 | 3 | 4;
    className?: string;
    children: ReactNode;
}) {
    const id = useId();
    const Titulo = `h${nivel}` as ElementType;
    return (
        <section className={className} aria-labelledby={id}>
            <Titulo className="cm-record__title" id={id}>
                {titulo}
            </Titulo>
            {children}
        </section>
    );
}

/** Bloco da ficha: título sobre um divisor e os pares rótulo e valor (ou outro conteúdo). */
export function RecordBlock({ titulo, itens, children, largo = false, nivel = 3 }: RecordBlockProps) {
    return (
        <Bloco titulo={titulo} nivel={nivel} className={largo ? 'cm-record__wide' : undefined}>
            {itens ? <Pairs itens={itens} /> : children}
        </Bloco>
    );
}

/** Seção da largura toda no fim da ficha (`.cm-record__section`), separada dos blocos por um divisor. Vai em `secoes`. */
export function RecordSection({ titulo, children, nivel = 3 }: RecordSectionProps) {
    return (
        <Bloco titulo={titulo} nivel={nivel} className="cm-record__section cm-record__wide">
            {children}
        </Bloco>
    );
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
export function RecordView({ children, secoes, midia, semPainel = false, nivel = 3 }: RecordViewProps) {
    return (
        <div className={classes('cm-record', !semPainel && 'cm-panel cr-ficha')}>
            <div className="cm-record__data">{children}</div>
            {midia && (
                <Bloco titulo={midia.titulo} nivel={nivel} className="cm-record__media">
                    {midia.conteudo}
                </Bloco>
            )}
            {secoes}
        </div>
    );
}
