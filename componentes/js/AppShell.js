// Gerado de src/ por scripts/gerar-js.mjs. Não edite: mude o src e rode `pnpm build:js`.
'use client';
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useEffect, useRef, useState, useSyncExternalStore, } from 'react';
import { flushSync } from 'react-dom';
import { Breadcrumb } from './Breadcrumb.js';
function LinkSimples({ children, ...props }) {
    return _jsx("a", { ...props, children: children });
}
const CONSULTA_ESTREITA = '(max-width: 920px)';
/** `null` = largura desconhecida (servidor, hidratação ou navegador sem `matchMedia`). */
function lerEstreita() {
    return typeof window.matchMedia === 'function' ? window.matchMedia(CONSULTA_ESTREITA).matches : null;
}
function larguraDoServidor() {
    return null;
}
function assinarLargura(aoMudar) {
    if (typeof window.matchMedia !== 'function')
        return () => { };
    const consulta = window.matchMedia(CONSULTA_ESTREITA);
    consulta.addEventListener('change', aoMudar);
    return () => consulta.removeEventListener('change', aoMudar);
}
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
export function AppShell({ nomeApp, hrefInicio, tituloPagina, itensNavegacao, versao, textos, acoes, children, link: Link = LinkSimples, paginaInicial = false, trilha = [], }) {
    const estreita = useSyncExternalStore(assinarLargura, lerEstreita, larguraDoServidor);
    const [aberta, setAberta] = useState(false);
    const [recolhida, setRecolhida] = useState(false);
    const lateralRef = useRef(null);
    const fundoRef = useRef(null);
    const botaoMenuRef = useRef(null);
    const botaoRecolherRef = useRef(null);
    const focoPendente = useRef(null);
    const shellRef = useRef(null);
    const [larguraMedida, setLarguraMedida] = useState(null);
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
    }
    // Depois de abrir, a medida sai e a coluna volta a acompanhar o rótulo mais longo, na mesma largura.
    useEffect(() => {
        if (recolhida || larguraMedida === null)
            return;
        const espera = window.setTimeout(() => setLarguraMedida(null), FIM_DA_ANIMACAO_MS);
        return () => window.clearTimeout(espera);
    }, [recolhida, larguraMedida]);
    useEffect(() => {
        const alvo = focoPendente.current;
        focoPendente.current = null;
        if (alvo === 'menu')
            botaoMenuRef.current?.focus();
        if (alvo === 'recolher')
            botaoRecolherRef.current?.focus();
        if (alvo === 'primeiro-link')
            lateralRef.current?.querySelector('a')?.focus();
    }, [aberta, recolhida]);
    useEffect(() => {
        if (!aberta)
            return;
        const fundo = fundoRef.current;
        const aoTeclar = (evento) => {
            if (evento.key !== 'Escape')
                return;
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
    const estiloShell = larguraMedida === null ? undefined : { '--cr-lateral-w': `${larguraMedida}px` };
    const menuOculto = estreita === false && !recolhida;
    const rotuloMenu = estreita === true && aberta ? textos.fecharNavegacao : textos.abrirNavegacao;
    return (_jsxs(_Fragment, { children: [_jsx("a", { className: "cm-skip", href: "#conteudo", children: textos.pularConteudo }), _jsxs("div", { className: classesShell, style: estiloShell, ref: shellRef, children: [_jsx("div", { className: "cm-shell__backdrop", ref: fundoRef }), _jsxs("aside", { className: "cm-sidebar", id: "navegacao", ref: lateralRef, children: [_jsxs("div", { className: "cm-sidebar__head", children: [_jsx(Link, { className: "cm-sidebar__brand", href: hrefInicio, onClick: fecharAoNavegar, children: nomeApp }), _jsx("button", { type: "button", className: "cm-sidebar__collapse", "aria-label": textos.recolherNavegacao, title: textos.recolherNavegacao, onClick: alternarPeloRecolher, ref: botaoRecolherRef, children: _jsx("i", { className: "bi bi-layout-sidebar", "aria-hidden": "true" }) })] }), _jsx("nav", { className: "cm-nav", "aria-label": textos.navegacaoPrincipal, children: itensNavegacao.map((item) => (_jsxs(Link, { className: item.ativo ? 'cm-nav__link is-active' : 'cm-nav__link', href: item.href, "aria-current": item.ativo ? 'page' : undefined, onClick: fecharAoNavegar, children: [_jsx("i", { className: `bi ${item.icone}`, "aria-hidden": "true" }), _jsx("span", { children: item.rotulo })] }, item.href))) }), _jsx("div", { className: "cm-sidebar__foot", children: versao })] }), _jsxs("div", { className: "cm-main", children: [_jsxs("header", { className: "cm-topbar", children: [_jsx("button", { type: "button", className: "cm-topbar__menu", "aria-controls": "navegacao", "aria-label": rotuloMenu, hidden: menuOculto, onClick: alternarPeloMenu, ref: botaoMenuRef, children: _jsx("i", { className: "bi bi-list", "aria-hidden": "true" }) }), trilha.length > 0 && _jsx(Breadcrumb, { itens: trilha, rotulo: textos.trilha, link: Link }), _jsx("h1", { className: "cm-topbar__title", children: tituloPagina }), _jsx("div", { className: "cm-topbar__aside", children: acoes })] }), _jsx("main", { className: "cm-scroll", children: _jsx("div", { className: "cm-content", id: "conteudo", tabIndex: -1, children: _jsx("div", { className: paginaInicial ? 'cm-page cm-page--home' : 'cm-page', children: children }) }) })] })] })] }));
}
