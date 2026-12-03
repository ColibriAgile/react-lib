import type { ComponentType } from 'react';

import type { LinkDoCartaoProps } from './Cards';

/** `naoEncontrada`: o endereço não existe (404). `erro`: a página falhou ao carregar. */
export type TipoErro = 'naoEncontrada' | 'erro';

const ICONES: Record<TipoErro, string> = {
    naoEncontrada: 'bi-signpost-split',
    erro: 'bi-exclamation-triangle',
};

export interface ErrorCardProps {
    tipo: TipoErro;
    /** O mesmo texto do título da barra superior (ex.: "Página não encontrada"). */
    titulo: string;
    /** Uma frase sobre o que aconteceu e o que fazer (ex.: "O endereço não existe ou mudou."). */
    texto: string;
    /** Saída da página: o rótulo e o endereço do início do app. */
    voltar: { rotulo: string; href: string };
    /** Componente de link do app (ex.: o `Link` do Next.js); sem ele, `<a>`. */
    link?: ComponentType<LinkDoCartaoProps>;
    /** Nível do título; 2 por padrão, porque o 1 é o título da barra superior. */
    nivel?: 2 | 3;
}

function LinkSimples({ href, className, children }: LinkDoCartaoProps) {
    return (
        <a href={href} className={className}>
            {children}
        </a>
    );
}

/**
 * Página de erro e de endereço inexistente do kit (`.cm-login__card.cm-error`), dentro do `AppShell`: ícone, título,
 * uma frase e o botão de volta ao início. Os textos vêm do app; o título repete o da barra superior.
 */
export function ErrorCard({ tipo, titulo, texto, voltar, link: Link = LinkSimples, nivel = 2 }: ErrorCardProps) {
    const Titulo = nivel === 2 ? 'h2' : 'h3';
    return (
        <div className="cm-panel cm-login__card cm-error" role="alert">
            <i className={`bi ${ICONES[tipo]} cm-error__icon`} aria-hidden="true" />
            <Titulo className="cm-login__title">{titulo}</Titulo>
            <p className="cm-login__text">{texto}</p>
            <Link href={voltar.href} className="cm-btn cm-error__back">
                {voltar.rotulo}
            </Link>
        </div>
    );
}
