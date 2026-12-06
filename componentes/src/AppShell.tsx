'use client';

import {
    useEffect,
    useId,
    useRef,
    useState,
    useSyncExternalStore,
    type ComponentType,
    type CSSProperties,
    type ReactNode,
} from 'react';
import { flushSync } from 'react-dom';

import { Breadcrumb, type ItemDaTrilha } from './Breadcrumb';

export interface ItemNavegacao {
    rotulo: string;
    href: string;
    /** Classe do ícone sem o prefixo `bi ` (ex.: `bi-house-door`). */
    icone: string;
    ativo: boolean;
}

/**
 * Grupo de itens na lateral, com um título que recolhe e abre a lista (`cm-nav__section`). Fica aberto ao montar; o
 * título é um botão com `aria-expanded`. A lista recolhida só é escondida (`hidden`): a largura da lateral continua
 * contando o rótulo mais longo.
 */
export interface SecaoNavegacao {
    /** Identifica a seção (ex.: `administracao`). */
    id: string;
    rotulo: string;
    itens: ItemNavegacao[];
}

/** Um item solto ou uma seção, na ordem em que aparecem na lateral. */
export type EntradaNavegacao = ItemNavegacao | SecaoNavegacao;

function ehSecao(entrada: EntradaNavegacao): entrada is SecaoNavegacao {
    return 'itens' in entrada;
}

export interface TextosAppShell {
    pularConteudo: string;
    abrirNavegacao: string;
    fecharNavegacao: string;
    recolherNavegacao: string;
    navegacaoPrincipal: string;
    /** `aria-label` da trilha na barra superior; "Trilha" por padrão. */
    trilha?: string;
}

/** Props que o `AppShell` passa ao componente de link do app (ex.: o `Link` do Next.js). */
export interface LinkDoShellProps {
    href: string;
    className: string;
    'aria-current'?: 'page';
    onClick?: () => void;
    children: ReactNode;
}

export interface AppShellProps {
    nomeApp: string;
    hrefInicio: string;
    tituloPagina: string;
    /** Itens soltos e seções (`SecaoNavegacao`), misturados na ordem da lateral. */
    itensNavegacao: readonly EntradaNavegacao[];
    versao: string;
    textos: TextosAppShell;
    acoes: ReactNode;
    children: ReactNode;
    /**
     * Componente de link do app (ex.: o `Link` do Next.js), usado na marca e na navegação para trocar de página sem
     * recarregar. Sem ele, `<a>`.
     */
    link?: ComponentType<LinkDoShellProps>;
    /** Página inicial: a casca do conteúdo ganha a marca-d'água do kit (`cm-page--home`). Padrão: `false`. */
    paginaInicial?: boolean;
    /**
     * Os níveis acima da página atual (ex.: em "Nova loja", o item Lojas), que a barra superior mostra antes do título
     * (`Breadcrumb`), com link para voltar. Na tela estreita, sobra só o de cima, como seta de voltar.
     */
    trilha?: readonly ItemDaTrilha[];
    /**
     * Aviso global (ex.: `<div class="cm-banner cm-banner--warning">…</div>`), no topo da área de rolagem, abaixo da
     * barra superior e rolando com a página.
     */
    aviso?: ReactNode;
    /**
     * Lembra, no `localStorage` (chave `cm-shell-collapsed`), se a lateral larga ficou recolhida, e a restaura sem
     * animação depois da hidratação (o 1º render é sempre o aberto). Só vale acima de 920 px. Padrão: `false`.
     */
    lembrarRecolhida?: boolean;
    /**
     * Identifica a página atual (ex.: o caminho da rota). Quando muda, a lateral sobreposta fecha e a área de rolagem
     * volta ao topo, para apps de página única, em que o shell não é remontado a cada rota. Opcional.
     */
    chavePagina?: string;
}

const CHAVE_RECOLHIDA = 'cm-shell-collapsed';

function lerRecolhidaGravada(): boolean {
    try {
        return localStorage.getItem(CHAVE_RECOLHIDA) === '1';
    } catch {
        return false;
    }
}

function gravarRecolhida(valor: boolean) {
    try {
        localStorage.setItem(CHAVE_RECOLHIDA, valor ? '1' : '0');
    } catch {
        // Preferência de conveniência: sem armazenamento, vale só nesta visita.
    }
}

interface ItemDaLateralProps {
    item: ItemNavegacao;
    link: ComponentType<LinkDoShellProps>;
    aoNavegar: () => void;
}

function ItemDaLateral({ item, link: Link, aoNavegar }: ItemDaLateralProps) {
    return (
        <Link
            className={item.ativo ? 'cm-nav__link is-active' : 'cm-nav__link'}
            href={item.href}
            aria-current={item.ativo ? 'page' : undefined}
            onClick={aoNavegar}
        >
            <i className={`bi ${item.icone}`} aria-hidden="true" />
            <span>{item.rotulo}</span>
        </Link>
    );
}

interface SecaoDaLateralProps {
    secao: SecaoNavegacao;
    link: ComponentType<LinkDoShellProps>;
    aoNavegar: () => void;
}

function SecaoDaLateral({ secao, link, aoNavegar }: SecaoDaLateralProps) {
    const [aberta, setAberta] = useState(true);
    const idLista = useId();
    return (
        <div className={aberta ? 'cm-nav__section is-open' : 'cm-nav__section'}>
            <button
                type="button"
                className="cm-nav__section-toggle"
                aria-expanded={aberta}
                aria-controls={idLista}
                onClick={() => setAberta(!aberta)}
            >
                <span>{secao.rotulo}</span>
                <i className="bi bi-chevron-down" aria-hidden="true" />
            </button>
            <div className="cm-nav__list" id={idLista} hidden={!aberta}>
                {secao.itens.map((item) => (
                    <ItemDaLateral key={item.href} item={item} link={link} aoNavegar={aoNavegar} />
                ))}
            </div>
        </div>
    );
}

function LinkSimples({ children, ...props }: LinkDoShellProps) {
    return <a {...props}>{children}</a>;
}

const CONSULTA_ESTREITA = '(max-width: 920px)';

/** `null` = largura desconhecida (servidor, hidratação ou navegador sem `matchMedia`). */
function lerEstreita(): boolean | null {
    return typeof window.matchMedia === 'function' ? window.matchMedia(CONSULTA_ESTREITA).matches : null;
}

function larguraDoServidor(): boolean | null {
    return null;
}

function assinarLargura(aoMudar: () => void) {
    if (typeof window.matchMedia !== 'function') return () => {};
    const consulta = window.matchMedia(CONSULTA_ESTREITA);
    consulta.addEventListener('change', aoMudar);
    return () => consulta.removeEventListener('change', aoMudar);
}

type AlvoFoco = 'menu' | 'recolher' | 'primeiro-link';

/** Duração da animação de recolher a lateral no kit (`.cm-shell`), com folga para a transição terminar. */
const FIM_DA_ANIMACAO_MS = 250;

/**
 * Shell do kit (`cm-shell`, DEC-07): lateral com marca, navegação e versão; barra superior com título e ações.
 * Acima de 920 px, a lateral recolhe (`cm-shell--collapsed`); até 920 px, abre sobre o conteúdo
 * (`cm-shell--overlay-open`), com o foco no 1º link, e fecha com Esc ou clique no fundo, com o foco de volta ao botão.
 * Com o `link` do app, a troca de página não recarrega o shell; por isso, escolher um item da navegação também fecha a
 * lateral sobreposta.
 *
 * O conteúdo da página fica numa casca única (`.cm-content` > `.cm-page`): o mesmo recuo da lateral e da barra superior
 * e o mesmo intervalo entre os blocos em todas as páginas. A página entrega só os blocos, sem invólucro próprio.
 *
 * Recolher e abrir a lateral larga é animado. A coluna do kit vai de `minmax(…, max-content)` a `0`, e o navegador não
 * anima o `max-content`: a lateral piscaria. Por isso, antes de recolher, o shell mede a lateral e passa a largura em px
 * (`--cr-lateral-w`, classe `cr-shell--medida`), e a coluna anima de px a 0 e de volta. A troca para px é aplicada sem
 * transição (`cr-shell--sem-transicao`): o Chrome abriria uma transição discreta do `max-content` aos px, e o recolher
 * partiria dela, num pulo. Depois de abrir, a medida sai, e a coluna volta a acompanhar o rótulo mais longo.
 */
export function AppShell({
    nomeApp,
    hrefInicio,
    tituloPagina,
    itensNavegacao,
    versao,
    textos,
    acoes,
    children,
    link: Link = LinkSimples,
    paginaInicial = false,
    trilha = [],
    aviso,
    lembrarRecolhida = false,
    chavePagina,
}: AppShellProps) {
    const estreita = useSyncExternalStore(assinarLargura, lerEstreita, larguraDoServidor);
    const [aberta, setAberta] = useState(false);
    const [recolhida, setRecolhida] = useState(false);
    const lateralRef = useRef<HTMLElement>(null);
    const fundoRef = useRef<HTMLDivElement>(null);
    const botaoMenuRef = useRef<HTMLButtonElement>(null);
    const botaoRecolherRef = useRef<HTMLButtonElement>(null);
    const focoPendente = useRef<AlvoFoco | null>(null);
    const shellRef = useRef<HTMLDivElement>(null);
    const areaRolagemRef = useRef<HTMLElement>(null);
    const [larguraMedida, setLarguraMedida] = useState<number | null>(null);
    const [medindo, setMedindo] = useState(false);

    function fecharSobreposta() {
        focoPendente.current = 'menu';
        setAberta(false);
    }

    /** A página nova recebe o foco do app; a lateral sobreposta só fecha, sem devolver o foco ao botão. */
    function fecharAoNavegar() {
        setAberta(false);
    }

    function alternarPeloMenu() {
        if (estreita === false) {
            focoPendente.current = 'recolher';
            setRecolhida(false);
            if (lembrarRecolhida) gravarRecolhida(false);
            return;
        }
        if (aberta) {
            fecharSobreposta();
            return;
        }
        focoPendente.current = 'primeiro-link';
        setAberta(true);
    }

    function alternarPeloRecolher() {
        if (estreita === true) {
            fecharSobreposta();
            return;
        }
        if (recolhida) {
            focoPendente.current = 'recolher';
            setRecolhida(false);
            if (lembrarRecolhida) gravarRecolhida(false);
            return;
        }
        const largura = lateralRef.current?.getBoundingClientRect().width ?? 0;
        // 1º passo: a largura em px, sem transição, já no DOM.
        flushSync(() => {
            setMedindo(true);
            setLarguraMedida(largura);
        });
        // Lê o layout para o navegador aplicar a largura medida antes de devolver a transição.
        void shellRef.current?.offsetWidth;
        // 2º passo: com a transição de volta, a coluna anima dos px a 0.
        focoPendente.current = 'menu';
        setMedindo(false);
        setRecolhida(true);
        if (lembrarRecolhida) gravarRecolhida(true);
    }

    // Restaura a lateral recolhida depois da hidratação, sem animação: o estado muda num quadro, já com a classe sem
    // transição, e ela sai no quadro seguinte.
    useEffect(() => {
        if (!lembrarRecolhida || !lerRecolhidaGravada()) return;
        let seguinte = 0;
        const quadro = window.requestAnimationFrame(() => {
            setMedindo(true);
            setRecolhida(true);
            seguinte = window.requestAnimationFrame(() => setMedindo(false));
        });
        return () => {
            window.cancelAnimationFrame(quadro);
            window.cancelAnimationFrame(seguinte);
        };
    }, [lembrarRecolhida]);

    // Página nova (app de página única): a lateral sobreposta fecha (ajuste de estado na renderização, sem efeito) e a
    // rolagem volta ao topo.
    const [paginaVista, setPaginaVista] = useState(chavePagina);
    if (chavePagina !== paginaVista) {
        setPaginaVista(chavePagina);
        setAberta(false);
    }
    useEffect(() => {
        if (chavePagina !== undefined) areaRolagemRef.current?.scrollTo?.(0, 0);
    }, [chavePagina]);

    // Depois de abrir, a medida sai e a coluna volta a acompanhar o rótulo mais longo, na mesma largura.
    useEffect(() => {
        if (recolhida || larguraMedida === null) return;
        const espera = window.setTimeout(() => setLarguraMedida(null), FIM_DA_ANIMACAO_MS);
        return () => window.clearTimeout(espera);
    }, [recolhida, larguraMedida]);

    useEffect(() => {
        const alvo = focoPendente.current;
        focoPendente.current = null;
        if (alvo === 'menu') botaoMenuRef.current?.focus();
        if (alvo === 'recolher') botaoRecolherRef.current?.focus();
        if (alvo === 'primeiro-link') lateralRef.current?.querySelector('a')?.focus();
    }, [aberta, recolhida]);

    useEffect(() => {
        if (!aberta) return;
        const fundo = fundoRef.current;
        const aoTeclar = (evento: KeyboardEvent) => {
            if (evento.key !== 'Escape') return;
            focoPendente.current = 'menu';
            setAberta(false);
        };
        const aoClicarNoFundo = () => {
            focoPendente.current = 'menu';
            setAberta(false);
        };
        document.addEventListener('keydown', aoTeclar);
        fundo?.addEventListener('click', aoClicarNoFundo);
        return () => {
            document.removeEventListener('keydown', aoTeclar);
            fundo?.removeEventListener('click', aoClicarNoFundo);
        };
    }, [aberta]);

    const classesShell = [
        'cm-shell',
        larguraMedida === null ? undefined : 'cr-shell--medida',
        medindo ? 'cr-shell--sem-transicao' : undefined,
        recolhida ? 'cm-shell--collapsed' : undefined,
        aberta ? 'cm-shell--overlay-open' : undefined,
    ]
        .filter(Boolean)
        .join(' ');
    const estiloShell =
        larguraMedida === null ? undefined : ({ '--cr-lateral-w': `${larguraMedida}px` } as CSSProperties);
    const menuOculto = estreita === false && !recolhida;
    const rotuloMenu = estreita === true && aberta ? textos.fecharNavegacao : textos.abrirNavegacao;

    return (
        <>
            <a className="cm-skip" href="#conteudo">
                {textos.pularConteudo}
            </a>
            <div className={classesShell} style={estiloShell} ref={shellRef}>
                <div className="cm-shell__backdrop" ref={fundoRef} />
                <aside className="cm-sidebar" id="navegacao" ref={lateralRef}>
                    <div className="cm-sidebar__head">
                        <Link className="cm-sidebar__brand" href={hrefInicio} onClick={fecharAoNavegar}>
                            {nomeApp}
                        </Link>
                        <button
                            type="button"
                            className="cm-sidebar__collapse"
                            aria-label={textos.recolherNavegacao}
                            title={textos.recolherNavegacao}
                            onClick={alternarPeloRecolher}
                            ref={botaoRecolherRef}
                        >
                            <i className="bi bi-layout-sidebar" aria-hidden="true" />
                        </button>
                    </div>
                    <nav className="cm-nav" aria-label={textos.navegacaoPrincipal}>
                        {itensNavegacao.map((entrada) =>
                            ehSecao(entrada) ? (
                                <SecaoDaLateral
                                    key={entrada.id}
                                    secao={entrada}
                                    link={Link}
                                    aoNavegar={fecharAoNavegar}
                                />
                            ) : (
                                <ItemDaLateral
                                    key={entrada.href}
                                    item={entrada}
                                    link={Link}
                                    aoNavegar={fecharAoNavegar}
                                />
                            ),
                        )}
                    </nav>
                    <div className="cm-sidebar__foot">{versao}</div>
                </aside>
                <div className="cm-main">
                    <header className="cm-topbar">
                        <button
                            type="button"
                            className="cm-topbar__menu"
                            aria-controls="navegacao"
                            aria-label={rotuloMenu}
                            hidden={menuOculto}
                            onClick={alternarPeloMenu}
                            ref={botaoMenuRef}
                        >
                            <i className="bi bi-list" aria-hidden="true" />
                        </button>
                        {trilha.length > 0 && <Breadcrumb itens={trilha} rotulo={textos.trilha} link={Link} />}
                        <h1 className="cm-topbar__title">{tituloPagina}</h1>
                        <div className="cm-topbar__aside">{acoes}</div>
                    </header>
                    <main className="cm-scroll" ref={areaRolagemRef}>
                        {aviso}
                        <div className="cm-content" id="conteudo" tabIndex={-1}>
                            <div className={paginaInicial ? 'cm-page cm-page--home' : 'cm-page'}>{children}</div>
                        </div>
                    </main>
                </div>
            </div>
        </>
    );
}
