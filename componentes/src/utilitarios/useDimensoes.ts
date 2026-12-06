'use client';

import { useEffect, useState } from 'react';

export interface Dimensoes {
    largura: number;
    altura: number;
}

function ler(): Dimensoes {
    if (typeof window === 'undefined') return { largura: 0, altura: 0 };
    return { largura: window.innerWidth, altura: window.innerHeight };
}

/** Largura e altura da janela, atualizadas ao redimensionar. No servidor (sem `window`) devolve zeros. */
export function useDimensoes(): Dimensoes {
    const [dimensoes, setDimensoes] = useState<Dimensoes>(ler);

    useEffect(() => {
        function aoRedimensionar() {
            setDimensoes(ler());
        }
        window.addEventListener('resize', aoRedimensionar);
        return () => window.removeEventListener('resize', aoRedimensionar);
    }, []);

    return dimensoes;
}
