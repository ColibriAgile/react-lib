'use client';

import { useId } from 'react';

import { useMenuFlutuante } from './menuFlutuante';
import { Tag, type TomEtiqueta } from './Tag';

export interface LojaDoSeletor {
    id: string;
    nome: string;
    /** Destino ao escolher a loja. A troca carrega o app inteiro para a loja escolhida. */
    href: string;
    /** Estado curto ao lado do nome (ex.: "Aberta", "Aguardando aprovação", "Rascunho"). */
    estado?: { rotulo: string; tom: TomEtiqueta };
}

export interface StoreSelectorProps {
    /** `title` do botão e começo do `aria-label`, antes do nome da loja (ex.: "Trocar de loja"). */
    rotulo: string;
    lojas: ReadonlyArray<LojaDoSeletor>;
    /** `id` da loja em uso; sem correspondência, vale a 1ª da lista. */
    lojaAtiva: string;
    /** Título da lista (ex.: "Suas lojas"). */
    titulo?: string;
    /** Linha no pé da lista (ex.: "Trocar de loja recarrega o portal inteiro para a loja escolhida."). */
    dica?: string;
    /** Chamado ao escolher uma loja, antes da navegação (ex.: para lembrar a última loja usada). */
    aoEscolherLoja?: (id: string) => void;
}

/**
 * Seletor de loja da barra superior: cada acesso é uma loja, e quem tem mais de uma troca por aqui. É um botão com o
 * nome da loja em uso que abre uma lista de links (sem `role="menu"`, como o `LanguageMenu`), com o estado de cada loja
 * e a atual marcada. Com uma loja só, mostra o nome, sem botão. Vai nas `acoes` do `AppShell`, antes do tema.
 */
export function StoreSelector({ rotulo, lojas, lojaAtiva, titulo, dica, aoEscolherLoja }: StoreSelectorProps) {
    const idLista = useId();
    const { aberto, posicao, alternar, botaoRef, listaRef } = useMenuFlutuante();
    const ativa = lojas.find((loja) => loja.id === lojaAtiva) ?? lojas[0];
    if (!ativa) return null;

    if (lojas.length === 1) {
        return (
            <span className="cm-topbar__action cr-seletor cr-seletor--unica" title={ativa.nome}>
                <i className="bi bi-shop" aria-hidden="true" />
                <span>{ativa.nome}</span>
            </span>
        );
    }

    return (
        <>
            {/* O nome acessível contém o nome visível da loja (label-content-name-mismatch). */}
            <button
                type="button"
                className="cm-topbar__action cr-seletor"
                aria-expanded={aberto}
                aria-controls={idLista}
                aria-label={`${rotulo}: ${ativa.nome}`}
                title={rotulo}
                onClick={alternar}
                ref={botaoRef}
            >
                <i className="bi bi-shop" aria-hidden="true" />
                <span>{ativa.nome}</span>
                <i className="bi bi-chevron-down cm-topbar__caret" aria-hidden="true" />
            </button>
            <ul
                className="cm-menu cm-menu--float cr-seletor__menu"
                id={idLista}
                aria-label={titulo ?? rotulo}
                hidden={!aberto}
                style={posicao ?? undefined}
                ref={listaRef}
            >
                {titulo && (
                    <li className="cm-menu__title" aria-hidden="true">
                        {titulo}
                    </li>
                )}
                {lojas.map((loja) => {
                    const atual = loja.id === ativa.id;
                    return (
                        <li key={loja.id} className={atual ? 'is-active' : undefined}>
                            <a
                                href={loja.href}
                                aria-current={atual ? 'true' : undefined}
                                title={loja.nome}
                                onClick={() => aoEscolherLoja?.(loja.id)}
                            >
                                <span className="cr-seletor__nome">{loja.nome}</span>
                                <span className="cr-seletor__fim">
                                    {loja.estado && <Tag tom={loja.estado.tom}>{loja.estado.rotulo}</Tag>}
                                    <i className="bi bi-check2 cr-seletor__marca" aria-hidden="true" />
                                </span>
                            </a>
                        </li>
                    );
                })}
                {dica && <li className="cm-menu__hint">{dica}</li>}
            </ul>
        </>
    );
}
