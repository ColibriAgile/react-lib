'use client';

import { useCallback, useEffect, useReducer, useRef, useState, type ChangeEvent, type FormEvent } from 'react';

import { mensagemDeErro, validar, type MensagensDeValidacao, type RegrasDeCampo } from './validacao';

/*
 * Estado e validação de formulário por referência: cada campo se registra com `registrarCampo` no `ref` e o hook
 * valida os registrados no envio, foca o primeiro com erro e guarda as mensagens em `erros`.
 */

export type ValoresDoFormulario = Record<string, unknown>;

type CampoElemento = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

interface CampoRegistrado {
    regras: RegrasDeCampo;
    elemento: CampoElemento;
}

type Acao =
    | { juntar: ValoresDoFormulario }
    | { remover: string[] }
    | { removerTodos: true }
    | { trocar: ValoresDoFormulario }
    | { padrao: string };

function reduzir(estado: ValoresDoFormulario, acao: Acao): ValoresDoFormulario {
    if ('juntar' in acao) return { ...estado, ...acao.juntar };
    if ('trocar' in acao) return { ...acao.trocar };
    if ('removerTodos' in acao) return {};
    if ('padrao' in acao) return estado[acao.padrao] ? estado : { ...estado, [acao.padrao]: '' };
    const novo = { ...estado };
    for (const nome of acao.remover) delete novo[nome];
    return novo;
}

export interface OpcoesDoFormulario {
    /** Frases dos erros. O que faltar usa o padrão em português (`MENSAGENS_VALIDACAO_PADRAO`). */
    mensagens?: Partial<MensagensDeValidacao>;
}

export function useFormulario<V extends ValoresDoFormulario = ValoresDoFormulario>(
    valoresIniciais: V = {} as V,
    { mensagens }: OpcoesDoFormulario = {},
) {
    const [valores, despachar] = useReducer(reduzir, valoresIniciais as ValoresDoFormulario);
    const [erros, setErros] = useState<Record<string, string>>({});
    const campos = useRef<Record<string, CampoRegistrado>>({});
    const nomes = useRef(new Set<string>());

    useEffect(() => {
        if (Object.keys(erros).length === 0) return;
        for (const nome of nomes.current) {
            if (erros[nome]) {
                campos.current[nome]?.elemento.focus();
                break;
            }
        }
    }, [erros]);

    const definirValores = useCallback((novos: ValoresDoFormulario) => despachar({ juntar: novos }), []);

    const aoMudar = useCallback(
        (evento: ChangeEvent<CampoElemento>) => despachar({ juntar: { [evento.target.name]: evento.target.value } }),
        [],
    );

    const aoMarcar = useCallback(
        (evento: ChangeEvent<HTMLInputElement>) =>
            despachar({ juntar: { [evento.target.name]: evento.target.checked } }),
        [],
    );

    const aoDefinir = useCallback((nome: string, valor: unknown) => despachar({ juntar: { [nome]: valor } }), []);

    /** Use no `ref` do campo: `ref={(e) => registrarCampo(e, { obrigatorio: true })}`. */
    const registrarCampo = useCallback((elemento: CampoElemento | null, regras: RegrasDeCampo = {}) => {
        if (!elemento) return;
        const nome = regras.name ?? elemento.name;
        if (nomes.current.has(nome)) return;
        nomes.current.add(nome);
        const porNome = document.getElementsByName(nome)[0] as CampoElemento | undefined;
        campos.current[nome] = { regras, elemento: elemento.name === nome ? elemento : (porNome ?? elemento) };
        despachar({ padrao: nome });
    }, []);

    const removerCampos = useCallback((lista: string[]) => {
        for (const nome of lista) {
            nomes.current.delete(nome);
            delete campos.current[nome];
        }
        despachar({ remover: lista });
    }, []);

    const removerCampo = useCallback((nome: string) => removerCampos([nome]), [removerCampos]);

    const removerTodosOsCampos = useCallback(() => {
        nomes.current.clear();
        campos.current = {};
        despachar({ removerTodos: true });
    }, []);

    const limparErros = useCallback(() => setErros({}), []);

    const limpar = useCallback(() => {
        despachar({ trocar: valoresIniciais });
        setErros({});
    }, [valoresIniciais]);

    function validarCampos(): Record<string, string> {
        const encontrados: Record<string, string> = {};
        for (const nome of nomes.current) {
            const campo = campos.current[nome];
            if (!campo || campo.elemento.disabled) continue;
            const erro = validar(valores, nome, campo.regras);
            if (erro) encontrados[nome] = mensagemDeErro(erro, mensagens);
        }
        return encontrados;
    }

    /** Há erro no campo? */
    function temErro(nome: string): boolean {
        return (erros[nome]?.length ?? 0) > 0;
    }

    /** Valida no envio: sem erro, chama `aoValidar`; com erro, mostra as mensagens e foca o primeiro campo. */
    const aoEnviar = (aoValidar: () => void) => (evento: FormEvent) => {
        evento.preventDefault();
        const encontrados = validarCampos();
        setErros(encontrados);
        if (Object.keys(encontrados).length === 0) aoValidar();
    };

    return {
        valores: valores as V,
        definirValores,
        erros,
        temErro,
        registrarCampo,
        removerCampo,
        removerCampos,
        removerTodosOsCampos,
        limpar,
        limparErros,
        aoMudar,
        aoMarcar,
        aoDefinir,
        aoEnviar,
    };
}
