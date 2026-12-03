'use client';

import { useId } from 'react';

import { useMenuFlutuante } from './menuFlutuante';

export interface UserMenuProps {
    /** `title` do botão e começo do `aria-label`, antes do nome (ex.: "Sua conta"). */
    rotulo: string;
    /** Nome de quem entrou, no botão e no topo da lista. */
    nome: string;
    /** E-mail de quem entrou, abaixo do nome no topo da lista. */
    email?: string;
    /**
     * Saída: `POST` em `url` por um formulário comum, sem JavaScript. A URL é uma rota do próprio app (BFF), que encerra
     * a sessão, apaga o cookie e redireciona para a tela de entrada.
     */
    sair: { rotulo: string; url: string };
    /**
     * Linha vertical (`.cm-topbar__divider`) antes do botão, que separa a conta das outras ações da barra, como no
     * protótipo. Padrão: `true`.
     */
    separador?: boolean;
}

/**
 * Menu da conta na barra superior: um botão com o nome de quem entrou que abre uma lista (sem `role="menu"`, como o
 * `LanguageMenu`), com o nome e o e-mail no topo e o Sair no fim. Esc e clique fora fecham com o foco no botão. Vai por
 * último nas `acoes` do `AppShell`, depois do tema, separado das outras ações pela linha vertical do kit.
 */
export function UserMenu({ rotulo, nome, email, sair, separador = true }: UserMenuProps) {
    const idLista = useId();
    const { aberto, posicao, alternar, botaoRef, listaRef } = useMenuFlutuante();

    return (
        <>
            {separador && <span className="cm-topbar__divider" aria-hidden="true" />}
            {/* O nome acessível contém o nome visível (label-content-name-mismatch). */}
            <button
                type="button"
                className="cm-topbar__action cr-usuario"
                aria-expanded={aberto}
                aria-controls={idLista}
                aria-label={`${rotulo}: ${nome}`}
                title={rotulo}
                onClick={alternar}
                ref={botaoRef}
            >
                <i className="bi bi-person-circle" aria-hidden="true" />
                <span className="cr-usuario__nome">{nome}</span>
                <i className="bi bi-chevron-down cm-topbar__caret" aria-hidden="true" />
            </button>
            <ul
                className="cm-menu cm-menu--float cr-usuario__menu"
                id={idLista}
                aria-label={rotulo}
                hidden={!aberto}
                style={posicao ?? undefined}
                ref={listaRef}
            >
                <li className="cr-usuario__quem">
                    <strong>{nome}</strong>
                    {email && <span>{email}</span>}
                </li>
                <li>
                    <form method="post" action={sair.url}>
                        <button type="submit" className="cr-usuario__sair">
                            <i className="bi bi-box-arrow-right" aria-hidden="true" />
                            <span>{sair.rotulo}</span>
                        </button>
                    </form>
                </li>
            </ul>
        </>
    );
}
