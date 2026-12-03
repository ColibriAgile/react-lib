import type { ComponentType, ReactNode } from 'react';

export interface LinkDoCartaoProps {
    href: string;
    className: string;
    children: ReactNode;
}

export interface CardProps {
    /** Classe do Bootstrap Icons sem o prefixo `bi `. */
    icone: string;
    titulo: string;
    /** Etiqueta de estado no cabeçalho (ex.: `<Tag tom="sucesso">Aberta</Tag>`). */
    etiqueta?: ReactNode;
    /** O valor principal: número ou texto curto. */
    valor: ReactNode;
    /** Unidade ao lado do valor (ex.: "pedidos"). */
    unidade?: string;
    /** No máximo uma linha de apoio. */
    meta?: ReactNode;
    /** Com `href`, o cartão inteiro é um link, com o chevron. */
    href?: string;
    /** Componente de link do app (ex.: o `Link` do Next.js); sem ele, `<a>`. */
    link?: ComponentType<LinkDoCartaoProps>;
}

function LinkSimples({ href, className, children }: LinkDoCartaoProps) {
    return (
        <a href={href} className={className}>
            {children}
        </a>
    );
}

/**
 * Cartão de resumo (`.cm-card`): só na página inicial e em resumos de poucos fatos, nunca cartão de métrica. Ícone,
 * título, etiqueta de estado, um valor e no máximo uma linha de apoio.
 */
export function Card({ icone, titulo, etiqueta, valor, unidade, meta, href, link: Link = LinkSimples }: CardProps) {
    const conteudo = (
        <>
            <div className="cm-card__head">
                <i className={`bi ${icone} cm-card__icon`} aria-hidden="true" />
                <h2 className="cm-card__title">{titulo}</h2>
                {etiqueta}
                {href && <i className="bi bi-chevron-right cm-card__go" aria-hidden="true" />}
            </div>
            <div className={typeof valor === 'number' ? 'cm-card__value' : 'cm-card__value cm-card__value--text'}>
                {valor}
                {unidade && <small>{unidade}</small>}
            </div>
            {meta && <div className="cm-card__meta">{meta}</div>}
        </>
    );
    if (href) {
        return (
            <Link href={href} className="cm-card">
                {conteudo}
            </Link>
        );
    }
    return <div className="cm-card">{conteudo}</div>;
}

/** Grade de cartões (`.cm-cards`). */
export function Cards({ children }: { children: ReactNode }) {
    return <div className="cm-cards">{children}</div>;
}
