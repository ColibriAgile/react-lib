'use client';

import { useEffect, useId, type MouseEvent } from 'react';

import { useMenuFlutuante } from './menuFlutuante';

export interface IdiomaDoMenu {
    codigo: string;
    nome: string;
    /** Destino já com caminho, query e hash. */
    href: string;
}

export interface LanguageMenuProps {
    /** `aria-label` e `title` do botão (ex.: "Idioma"). */
    rotulo: string;
    idiomaAtivo: string;
    idiomas: IdiomaDoMenu[];
    aoEscolherIdioma?: (codigo: string) => void;
}

const CHAVE_FOCO = 'cm-idioma-foco';

function caminhoAtual(): string {
    return window.location.pathname + window.location.search + window.location.hash;
}

/**
 * Menu de idioma da barra superior (DEC-07): botão que abre uma lista de links, sem `role="menu"`.
 * Esc e clique fora fecham com o foco no botão. Depois da troca, a página nova devolve o foco ao botão
 * pela chave `cm-idioma-foco` do `sessionStorage`.
 */
export function LanguageMenu({ rotulo, idiomaAtivo, idiomas, aoEscolherIdioma }: LanguageMenuProps) {
    const idLista = useId();
    const { aberto, posicao, alternar, botaoRef, listaRef } = useMenuFlutuante();

    useEffect(() => {
        let gravado: string | null = null;
        try {
            gravado = sessionStorage.getItem(CHAVE_FOCO);
            sessionStorage.removeItem(CHAVE_FOCO);
        } catch {
            return;
        }
        if (gravado !== null && gravado === caminhoAtual()) botaoRef.current?.focus();
    }, [botaoRef]);

    function aoEscolher(evento: MouseEvent<HTMLAnchorElement>, idioma: IdiomaDoMenu) {
        const semModificador =
            evento.button === 0 && !evento.ctrlKey && !evento.metaKey && !evento.shiftKey && !evento.altKey;
        if (semModificador) {
            try {
                sessionStorage.setItem(CHAVE_FOCO, idioma.href);
            } catch {
                // Armazenamento bloqueado: a página nova não devolve o foco ao botão.
            }
        }
        aoEscolherIdioma?.(idioma.codigo);
    }

    const sigla = idiomaAtivo.toUpperCase();

    return (
        <>
            {/* O nome acessível contém o texto visível (a sigla) fora de parênteses, que o axe ignora (label-content-name-mismatch). */}
            <button
                type="button"
                className="cm-topbar__action"
                aria-expanded={aberto}
                aria-controls={idLista}
                aria-label={`${rotulo}: ${sigla}`}
                title={rotulo}
                onClick={alternar}
                ref={botaoRef}
            >
                <i className="bi bi-translate" aria-hidden="true" />
                <span>{sigla}</span>
                <i className="bi bi-chevron-down cm-topbar__caret" aria-hidden="true" />
            </button>
            <ul
                className="cm-menu cm-menu--float"
                id={idLista}
                hidden={!aberto}
                style={posicao ?? undefined}
                ref={listaRef}
            >
                {idiomas.map((idioma) => (
                    <li key={idioma.codigo} className={idioma.codigo === idiomaAtivo ? 'is-active' : undefined}>
                        <a
                            href={idioma.href}
                            lang={idioma.codigo}
                            hrefLang={idioma.codigo}
                            onClick={(evento) => aoEscolher(evento, idioma)}
                        >
                            <span>{idioma.nome}</span>
                            {idioma.codigo === idiomaAtivo ? <i className="bi bi-check2" aria-hidden="true" /> : null}
                        </a>
                    </li>
                ))}
            </ul>
        </>
    );
}
