import type { ComponentType, ReactNode } from 'react';

/** Um nível da trilha acima da página atual (ex.: "Lojas", em `/lojas`). */
export interface ItemDaTrilha {
    rotulo: string;
    href: string;
}

/** Props que a trilha passa ao componente de link do app (ex.: o `Link` do Next.js). */
export interface LinkDaTrilhaProps {
    href: string;
    className: string;
    children: ReactNode;
}

function LinkSimples({ children, ...props }: LinkDaTrilhaProps) {
    return <a {...props}>{children}</a>;
}

export interface BreadcrumbProps {
    /** Os níveis acima da página, do mais alto ao mais próximo (ex.: Lojas, Bella Massa · Centro). */
    itens: readonly ItemDaTrilha[];
    /** A página atual, no fim da trilha, sem link (`aria-current="page"`). Na barra do `AppShell`, é o título. */
    atual?: string;
    /** `aria-label` da navegação; "Trilha" por padrão. */
    rotulo?: string;
    /** Componente de link do app (ex.: o `Link` do Next.js), para trocar de página sem recarregar. Sem ele, `<a>`. */
    link?: ComponentType<LinkDaTrilhaProps>;
}

/**
 * Trilha de navegação (`.cr-trilha`): os níveis acima da página, com link, separados por `›`. Serve para voltar da
 * página de dentro (cadastro, detalhe, edição) à lista de onde ela saiu. Na tela estreita, sobra só o nível de cima,
 * como seta de voltar, com o nome dele para o leitor de tela. O kit não tem a peça; o `AppShell` a mostra na barra
 * superior pela prop `trilha`.
 */
export function Breadcrumb({ itens, atual, rotulo = 'Trilha', link: Link = LinkSimples }: BreadcrumbProps) {
    if (itens.length === 0 && !atual) return null;
    return (
        <nav className="cr-trilha" aria-label={rotulo}>
            <ol className="cr-trilha__lista">
                {itens.map((item, indice) => {
                    const ultimo = indice === itens.length - 1;
                    return (
                        <li key={item.href} className="cr-trilha__item">
                            <Link href={item.href} className="cr-trilha__link">
                                {ultimo && <i className="bi bi-arrow-left cr-trilha__voltar" aria-hidden="true" />}
                                <span className="cr-trilha__texto">{item.rotulo}</span>
                            </Link>
                        </li>
                    );
                })}
                {atual && (
                    <li className="cr-trilha__item">
                        <span className="cr-trilha__atual" aria-current="page">
                            {atual}
                        </span>
                    </li>
                )}
            </ol>
        </nav>
    );
}
