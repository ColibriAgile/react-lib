'use client';

import { useId } from 'react';

import { useMenuFlutuante } from './menuFlutuante';

export interface OpcaoTopbarMenu {
    /** Identifica a opção na lista. */
    chave: string;
    rotulo: string;
    /** A opção em uso: ganha o destaque e o `aria-current`. */
    selecionada?: boolean;
    aoEscolher: () => void;
}

export interface TopbarMenuProps {
    /** `title` do botão e começo do `aria-label`, antes do `texto` (ex.: "Loja"). */
    rotulo: string;
    /** O que o botão mostra (ex.: o nome da loja em uso). */
    texto: string;
    /** Classe do ícone sem o prefixo `bi ` (ex.: `bi-shop`). Sem ela, só o texto. */
    icone?: string;
    opcoes: readonly OpcaoTopbarMenu[];
}

/**
 * Ação da barra superior que abre uma lista de opções (`cm-topbar__action` + `cm-menu--float`), como o `LanguageMenu`,
 * mas com opções que chamam uma função em vez de navegar (ex.: trocar de loja ou de ambiente). Esc e clique fora
 * fecham com o foco no botão; escolher uma opção fecha e devolve o foco ao botão. Vai nas `acoes` do `AppShell`.
 */
export function TopbarMenu({ rotulo, texto, icone, opcoes }: TopbarMenuProps) {
    const idLista = useId();
    const { aberto, posicao, alternar, botaoRef, listaRef } = useMenuFlutuante();

    function escolher(opcao: OpcaoTopbarMenu) {
        alternar();
        botaoRef.current?.focus();
        opcao.aoEscolher();
    }

    return (
        <>
            {/* O nome acessível contém o texto visível (label-content-name-mismatch). */}
            <button
                type="button"
                className="cm-topbar__action"
                aria-expanded={aberto}
                aria-controls={idLista}
                aria-label={`${rotulo}: ${texto}`}
                title={rotulo}
                onClick={alternar}
                ref={botaoRef}
            >
                {icone && <i className={`bi ${icone}`} aria-hidden="true" />}
                <span>{texto}</span>
                <i className="bi bi-chevron-down cm-topbar__caret" aria-hidden="true" />
            </button>
            <ul
                className="cm-menu cm-menu--float"
                id={idLista}
                aria-label={rotulo}
                hidden={!aberto}
                style={posicao ?? undefined}
                ref={listaRef}
            >
                {opcoes.map((opcao) => (
                    <li key={opcao.chave} className={opcao.selecionada ? 'is-active' : undefined}>
                        <button
                            type="button"
                            className="cr-menu__opcao"
                            aria-current={opcao.selecionada ? 'true' : undefined}
                            onClick={() => escolher(opcao)}
                        >
                            <span>{opcao.rotulo}</span>
                            {opcao.selecionada && <i className="bi bi-check2" aria-hidden="true" />}
                        </button>
                    </li>
                ))}
            </ul>
        </>
    );
}
