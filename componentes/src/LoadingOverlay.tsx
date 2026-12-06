export interface LoadingOverlayProps {
    /** Liga e desliga o carregamento. Desligado, não renderiza nada. */
    ativo: boolean;
    /** O que está acontecendo (ex.: "Salvando…"). "Carregando…" por padrão. */
    rotulo?: string;
}

/**
 * Carregamento que bloqueia a tela durante uma operação: um véu sobre a página, que continua visível ao fundo, e o
 * indicador no centro, anunciado com `role="status"`. Para o carregamento de uma área só, use o `Loading`. Ele cobre
 * os cliques, mas não o Tab: para a operação que não pode ser interrompida, prefira desabilitar o botão.
 */
export function LoadingOverlay({ ativo, rotulo = 'Carregando…' }: LoadingOverlayProps) {
    if (!ativo) return null;
    return (
        <div className="cr-loading-overlay" aria-busy="true">
            <div className="cr-loading-overlay__caixa" role="status">
                <i className="bi bi-arrow-repeat cm-spin" aria-hidden="true" />
                <span>{rotulo}</span>
            </div>
        </div>
    );
}
