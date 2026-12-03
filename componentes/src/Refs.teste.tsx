import { render } from '@testing-library/react';
import { createRef, type ReactElement, type RefObject } from 'react';
import { describe, expect, it } from 'vitest';

import { Button } from './Button';
import { Checkbox, Input, SearchInput, Select, Textarea } from './Form';
import { IconButton } from './IconButton';
import { CentavosInput, CepInput, CnpjInput, OneTimeCodeInput, TelefoneInput, TimeInput } from './MaskedInputs';
import { PasswordInput } from './PasswordInput';

/**
 * O `ref` chega ao elemento nativo por `forwardRef`, e não como prop comum (que só o React 19 repassa): assim os campos
 * e os botões servem também aos apps no React 18.
 */
function conferir<T extends HTMLElement>(
    criar: (ref: RefObject<T | null>) => ReactElement,
    tipo: new () => T,
    tag: string,
) {
    const ref = createRef<T>();
    render(criar(ref));
    expect(ref.current).toBeInstanceOf(tipo);
    expect(ref.current?.tagName).toBe(tag);
}

const semMudar = () => {};

describe('ref nos campos e nos botões', () => {
    it('Input, Select, Textarea, SearchInput e Checkbox entregam o elemento do campo', () => {
        conferir((ref) => <Input ref={ref} />, HTMLInputElement, 'INPUT');
        conferir(
            (ref) => (
                <Select ref={ref}>
                    <option>A</option>
                </Select>
            ),
            HTMLSelectElement,
            'SELECT',
        );
        conferir((ref) => <Textarea ref={ref} />, HTMLTextAreaElement, 'TEXTAREA');
        conferir((ref) => <SearchInput ref={ref} rotulo="Buscar" />, HTMLInputElement, 'INPUT');
        conferir((ref) => <Checkbox ref={ref} rotulo="Ativa" />, HTMLInputElement, 'INPUT');
    });

    it('os campos com máscara e o de senha entregam o <input>', () => {
        conferir((ref) => <CnpjInput ref={ref} valor="" aoMudar={semMudar} />, HTMLInputElement, 'INPUT');
        conferir((ref) => <TelefoneInput ref={ref} valor="" aoMudar={semMudar} />, HTMLInputElement, 'INPUT');
        conferir((ref) => <CepInput ref={ref} valor="" aoMudar={semMudar} />, HTMLInputElement, 'INPUT');
        conferir((ref) => <TimeInput ref={ref} valor="" aoMudar={semMudar} />, HTMLInputElement, 'INPUT');
        conferir((ref) => <OneTimeCodeInput ref={ref} valor="" aoMudar={semMudar} />, HTMLInputElement, 'INPUT');
        conferir((ref) => <CentavosInput ref={ref} valor={null} aoMudar={semMudar} />, HTMLInputElement, 'INPUT');
        conferir((ref) => <PasswordInput ref={ref} rotuloMostrar="Mostrar senha" />, HTMLInputElement, 'INPUT');
    });

    it('Button e IconButton entregam o <button>', () => {
        conferir(
            (ref) => (
                <Button ref={ref} variante="principal">
                    Salvar
                </Button>
            ),
            HTMLButtonElement,
            'BUTTON',
        );
        conferir((ref) => <IconButton ref={ref} rotulo="Editar" icone="bi-pencil" />, HTMLButtonElement, 'BUTTON');
    });
});
