import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { useDimensoes } from './useDimensoes';

const original = { w: window.innerWidth, h: window.innerHeight };

function redimensionar(w: number, h: number) {
    Object.assign(window, { innerWidth: w, innerHeight: h });
    window.dispatchEvent(new Event('resize'));
}

describe('useDimensoes', () => {
    afterEach(() => Object.assign(window, { innerWidth: original.w, innerHeight: original.h }));

    it('começa com o tamanho da janela e acompanha o redimensionamento', () => {
        Object.assign(window, { innerWidth: 800, innerHeight: 600 });
        const { result } = renderHook(() => useDimensoes());
        expect(result.current).toEqual({ largura: 800, altura: 600 });

        act(() => redimensionar(1024, 768));
        expect(result.current).toEqual({ largura: 1024, altura: 768 });
    });

    it('para de ouvir ao desmontar', () => {
        const { result, unmount } = renderHook(() => useDimensoes());
        unmount();
        const antes = result.current;
        act(() => redimensionar(321, 123));
        expect(result.current).toBe(antes);
    });
});
