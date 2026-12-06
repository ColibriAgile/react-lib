'use client';

import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react';

/*
 * Estado de autenticação da tela: quem está logado e se o login deve aparecer. Não sabe de endpoint, rota nem formato
 * de usuário: o app faz a chamada de login/logout e informa o resultado aqui.
 */

export interface AuthContextValue<U = unknown> {
    autenticado: boolean;
    usuario: U | null;
    /** O app deve mostrar o login (a sessão caiu, por exemplo). */
    mostrarLogin: boolean;
    /** Registra o login feito e roda o `aoEntrar` que `pedirLogin` guardou, se houver. */
    entrar: (usuario: U) => void;
    /** Registra a saída. */
    sair: () => void;
    /** Pede o login e guarda o que fazer depois dele (por exemplo, repetir a ação que a sessão caída interrompeu). */
    pedirLogin: (aoEntrar?: () => void) => void;
}

const AuthContext = createContext<AuthContextValue>({
    autenticado: false,
    usuario: null,
    mostrarLogin: false,
    entrar: () => {},
    sair: () => {},
    pedirLogin: () => {},
});

interface Estado<U> {
    autenticado: boolean;
    usuario: U | null;
    mostrarLogin: boolean;
}

export interface AuthProviderProps<U = unknown> {
    children: ReactNode;
    /** Usuário já conhecido na montagem (por exemplo, o da sessão que o app consultou antes). */
    usuarioInicial?: U | null;
}

/** Provedor da autenticação. Use `useAuth()` abaixo dele. */
export function AuthProvider<U = unknown>({ children, usuarioInicial = null }: AuthProviderProps<U>) {
    const [estado, setEstado] = useState<Estado<U>>({
        autenticado: usuarioInicial !== null,
        usuario: usuarioInicial,
        mostrarLogin: false,
    });
    const aoEntrar = useRef<(() => void) | null>(null);

    const entrar = useCallback((usuario: U) => {
        const depois = aoEntrar.current;
        aoEntrar.current = null;
        setEstado({ autenticado: true, usuario, mostrarLogin: false });
        depois?.();
    }, []);

    const sair = useCallback(() => {
        aoEntrar.current = null;
        setEstado({ autenticado: false, usuario: null, mostrarLogin: false });
    }, []);

    const pedirLogin = useCallback((depois?: () => void) => {
        aoEntrar.current = depois ?? null;
        setEstado({ autenticado: false, usuario: null, mostrarLogin: true });
    }, []);

    const valor = useMemo<AuthContextValue<U>>(
        () => ({ ...estado, entrar, sair, pedirLogin }),
        [estado, entrar, sair, pedirLogin],
    );
    return <AuthContext.Provider value={valor as AuthContextValue}>{children}</AuthContext.Provider>;
}

/** Estado da autenticação. Fora de um `AuthProvider` devolve "não autenticado", com as ações sem efeito. */
export function useAuth<U = unknown>(): AuthContextValue<U> {
    return useContext(AuthContext) as AuthContextValue<U>;
}
