'use client';

import { Component, type ErrorInfo, type ReactNode } from 'react';

import { ErrorCard } from './ErrorCard';

export interface ErrorBoundaryProps {
    children: ReactNode;
    /** Título do cartão de erro. */
    titulo?: string;
    /** Uma frase sobre o que aconteceu e o que fazer. */
    texto?: string;
    /** Saída da página: o rótulo e o endereço do início do app. */
    voltar?: { rotulo: string; href: string };
    /** Mostra o erro e a pilha de componentes num `<details>` (para suporte e desenvolvimento). Desligado por padrão. */
    mostrarDetalhes?: boolean;
    /** Rótulo do `<details>`. */
    rotuloDetalhes?: string;
    /** Cartão próprio no lugar do padrão. A função recebe o erro e `tentarDeNovo`, que remonta o conteúdo. */
    fallback?: ReactNode | ((erro: Error, tentarDeNovo: () => void) => ReactNode);
    /** Chamado uma vez por erro capturado: o lugar de mandar para o log do app. */
    aoErrar?: (erro: Error, info: ErrorInfo) => void;
    /** Quando algum valor da lista muda (ex.: o endereço da página), a barreira se redefine e tenta o conteúdo de novo. */
    chavesDeRedefinicao?: ReadonlyArray<unknown>;
}

interface Estado {
    erro: Error | null;
    pilha: string | null;
}

function mudou(a: ReadonlyArray<unknown> = [], b: ReadonlyArray<unknown> = []): boolean {
    return a.length !== b.length || a.some((valor, i) => !Object.is(valor, b[i]));
}

/**
 * Barreira de erro de renderização: se o conteúdo quebrar, a página mostra o `ErrorCard` do kit em vez de ficar em
 * branco. Não pega erro de evento nem de código assíncrono, só o que acontece ao desenhar. Coloque em volta das rotas.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, Estado> {
    state: Estado = { erro: null, pilha: null };

    static getDerivedStateFromError(erro: Error): Estado {
        return { erro, pilha: null };
    }

    componentDidCatch(erro: Error, info: ErrorInfo) {
        this.setState({ pilha: info.componentStack ?? null });
        this.props.aoErrar?.(erro, info);
    }

    componentDidUpdate(anterior: ErrorBoundaryProps) {
        if (this.state.erro && mudou(anterior.chavesDeRedefinicao, this.props.chavesDeRedefinicao)) {
            this.tentarDeNovo();
        }
    }

    tentarDeNovo = () => this.setState({ erro: null, pilha: null });

    render() {
        const { erro, pilha } = this.state;
        if (!erro) return this.props.children;

        const { fallback, titulo, texto, voltar, mostrarDetalhes, rotuloDetalhes } = this.props;
        if (typeof fallback === 'function') return fallback(erro, this.tentarDeNovo);
        if (fallback !== undefined) return fallback;

        return (
            <>
                <ErrorCard
                    tipo="erro"
                    titulo={titulo ?? 'Algo deu errado'}
                    texto={texto ?? 'A página falhou ao carregar. Tente de novo em instantes.'}
                    voltar={voltar ?? { rotulo: 'Voltar ao início', href: '/' }}
                />
                {mostrarDetalhes && (
                    <details className="cr-erro-detalhes">
                        <summary>{rotuloDetalhes ?? 'Detalhes técnicos'}</summary>
                        <pre>{`${erro.toString()}${pilha ?? ''}`}</pre>
                    </details>
                )}
            </>
        );
    }
}
