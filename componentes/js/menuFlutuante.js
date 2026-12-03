// Gerado de src/ por scripts/gerar-js.mjs. Não edite: mude o src e rode `pnpm build:js`.
import { useEffect, useRef, useState } from 'react';
/**
 * Abre e fecha um `.cm-menu--float` preso a um botão da barra superior, alinhado à direita dele.
 * Esc e clique fora fecham com o foco no botão; o foco sair do botão e da lista, ou a janela mudar de tamanho, fecha sem
 * mover o foco.
 */
export function useMenuFlutuante() {
    const [posicao, setPosicao] = useState(null);
    const botaoRef = useRef(null);
    const listaRef = useRef(null);
    const aberto = posicao !== null;
    useEffect(() => {
        if (!aberto)
            return;
        const dentro = (alvo) => alvo instanceof Node && (botaoRef.current?.contains(alvo) || listaRef.current?.contains(alvo));
        const fecharComFoco = () => {
            setPosicao(null);
            botaoRef.current?.focus();
        };
        const fechar = () => setPosicao(null);
        const aoTeclar = (evento) => {
            if (evento.key === 'Escape')
                fecharComFoco();
        };
        const aoClicar = (evento) => {
            if (!dentro(evento.target))
                fecharComFoco();
        };
        const aoFocar = (evento) => {
            if (!dentro(evento.target))
                fechar();
        };
        document.addEventListener('keydown', aoTeclar);
        document.addEventListener('click', aoClicar);
        document.addEventListener('focusin', aoFocar);
        window.addEventListener('resize', fechar);
        return () => {
            document.removeEventListener('keydown', aoTeclar);
            document.removeEventListener('click', aoClicar);
            document.removeEventListener('focusin', aoFocar);
            window.removeEventListener('resize', fechar);
        };
    }, [aberto]);
    function alternar() {
        if (aberto) {
            setPosicao(null);
            return;
        }
        const retangulo = botaoRef.current?.getBoundingClientRect();
        setPosicao({
            top: retangulo?.bottom ?? 0,
            right: retangulo ? window.innerWidth - retangulo.right : 0,
        });
    }
    return { aberto, posicao, alternar, botaoRef, listaRef };
}
