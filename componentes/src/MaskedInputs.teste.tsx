import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState, type ComponentType } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { conferirAcessibilidade } from './axe';
import { Field } from './Form';
import {
    CentavosInput,
    CepInput,
    CnpjInput,
    OneTimeCodeInput,
    TelefoneInput,
    type MaskedInputProps,
} from './MaskedInputs';

/** O campo dentro de um `Field`, com o valor guardado como o app guarda; `aoMudar` registra o valor do contrato. */
function Formulario({
    Campo,
    inicial = '',
    aoMudar,
}: {
    Campo: ComponentType<MaskedInputProps>;
    inicial?: string;
    aoMudar: (valor: string) => void;
}) {
    const [valor, setValor] = useState(inicial);
    return (
        <Field rotulo="Campo">
            {(controle) => (
                <Campo
                    {...controle}
                    valor={valor}
                    aoMudar={(novo) => {
                        setValor(novo);
                        aoMudar(novo);
                    }}
                />
            )}
        </Field>
    );
}

describe('CnpjInput', () => {
    it('mostra a máscara enquanto digita e entrega os 14 caracteres', async () => {
        const aoMudar = vi.fn();
        render(<Formulario Campo={CnpjInput} aoMudar={aoMudar} />);
        const campo = screen.getByLabelText<HTMLInputElement>('Campo');
        await userEvent.type(campo, '11222333000181');
        expect(campo.value).toBe('11.222.333/0001-81');
        expect(aoMudar).toHaveBeenLastCalledWith('11222333000181');
        expect(campo.className).toBe('cm-input cm-mono');
        expect(campo.getAttribute('autocapitalize')).toBe('characters');
    });

    it('aceita o CNPJ alfanumérico em minúsculas e passa para maiúsculas', async () => {
        const aoMudar = vi.fn();
        render(<Formulario Campo={CnpjInput} aoMudar={aoMudar} />);
        const campo = screen.getByLabelText<HTMLInputElement>('Campo');
        await userEvent.type(campo, '12abc34501de35');
        expect(campo.value).toBe('12.ABC.345/01DE-35');
        expect(aoMudar).toHaveBeenLastCalledWith('12ABC34501DE35');
    });
});

describe('TelefoneInput', () => {
    it('mostra o celular com a máscara e entrega em E.164', async () => {
        const aoMudar = vi.fn();
        render(<Formulario Campo={TelefoneInput} aoMudar={aoMudar} />);
        const campo = screen.getByLabelText<HTMLInputElement>('Campo');
        await userEvent.type(campo, '11934567890');
        expect(campo.value).toBe('(11) 93456-7890');
        expect(aoMudar).toHaveBeenLastCalledWith('+5511934567890');
        expect(campo.getAttribute('inputmode')).toBe('tel');
        expect(campo.getAttribute('type')).toBe('text');
    });

    it('colar o número com +55 entrega o mesmo E.164', async () => {
        const aoMudar = vi.fn();
        render(<Formulario Campo={TelefoneInput} aoMudar={aoMudar} />);
        const campo = screen.getByLabelText<HTMLInputElement>('Campo');
        await userEvent.click(campo);
        await userEvent.paste('+55 (11) 3456-7890');
        expect(campo.value).toBe('(11) 3456-7890');
        expect(aoMudar).toHaveBeenLastCalledWith('+551134567890');
    });

    it('apagar tudo entrega texto vazio', async () => {
        const aoMudar = vi.fn();
        render(<Formulario Campo={TelefoneInput} inicial="+551134567890" aoMudar={aoMudar} />);
        const campo = screen.getByLabelText<HTMLInputElement>('Campo');
        await userEvent.clear(campo);
        expect(campo.value).toBe('');
        expect(aoMudar).toHaveBeenLastCalledWith('');
    });
});

describe('CepInput', () => {
    it('mostra o hífen e entrega os 8 dígitos, ignorando letras', async () => {
        const aoMudar = vi.fn();
        render(<Formulario Campo={CepInput} aoMudar={aoMudar} />);
        const campo = screen.getByLabelText<HTMLInputElement>('Campo');
        await userEvent.type(campo, '01a419001');
        expect(campo.value).toBe('01419-001');
        expect(aoMudar).toHaveBeenLastCalledWith('01419001');
        expect(campo.getAttribute('autocomplete')).toBe('postal-code');
        expect(campo.getAttribute('inputmode')).toBe('numeric');
    });

    it('não tem violação critical nem serious do axe', async () => {
        const { container } = render(<Formulario Campo={CepInput} inicial="01419001" aoMudar={vi.fn()} />);
        await conferirAcessibilidade(container);
    });
});

describe('OneTimeCodeInput', () => {
    it('aceita só os 6 dígitos do código e pede a sugestão do celular', async () => {
        const aoMudar = vi.fn();
        render(<Formulario Campo={OneTimeCodeInput} aoMudar={aoMudar} />);
        const campo = screen.getByLabelText<HTMLInputElement>('Campo');
        await userEvent.click(campo);
        await userEvent.paste('482 913 7');
        expect(campo.value).toBe('482913');
        expect(aoMudar).toHaveBeenLastCalledWith('482913');
        expect(campo.getAttribute('autocomplete')).toBe('one-time-code');
        expect(campo.getAttribute('inputmode')).toBe('numeric');
    });
});

/** O campo de dinheiro dentro de um `Field`, com os centavos guardados como o app guarda. */
function FormularioDinheiro({
    inicial = null,
    aoMudar,
}: {
    inicial?: number | null;
    aoMudar: (c: number | null) => void;
}) {
    const [valor, setValor] = useState<number | null>(inicial);
    return (
        <Field rotulo="Pedido mínimo">
            {(controle) => (
                <CentavosInput
                    {...controle}
                    valor={valor}
                    aoMudar={(novo) => {
                        setValor(novo);
                        aoMudar(novo);
                    }}
                />
            )}
        </Field>
    );
}

describe('CentavosInput', () => {
    function campo() {
        return screen.getByLabelText<HTMLInputElement>('Pedido mínimo');
    }

    it('os dígitos entram pela direita, com o R$ unido ao campo', async () => {
        const aoMudar = vi.fn();
        render(<FormularioDinheiro aoMudar={aoMudar} />);
        await userEvent.type(campo(), '5');
        expect(campo().value).toBe('0,05');
        await userEvent.type(campo(), '490');
        expect(campo().value).toBe('54,90');
        expect(aoMudar).toHaveBeenLastCalledWith(5490);
        expect(campo().previousElementSibling?.textContent).toBe('R$');
        expect(campo().className).toBe('cm-input cm-mono');
    });

    it('mostra o milhar e aceita o valor colado com o símbolo', async () => {
        const aoMudar = vi.fn();
        render(<FormularioDinheiro aoMudar={aoMudar} />);
        await userEvent.click(campo());
        await userEvent.paste('R$ 1.234,56');
        expect(campo().value).toBe('1.234,56');
        expect(aoMudar).toHaveBeenLastCalledWith(123456);
    });

    it('o apagar tira o último dígito, até esvaziar o campo', async () => {
        const aoMudar = vi.fn();
        render(<FormularioDinheiro inicial={150} aoMudar={aoMudar} />);
        expect(campo().value).toBe('1,50');
        await userEvent.type(campo(), '{Backspace}');
        expect(campo().value).toBe('0,15');
        await userEvent.type(campo(), '{Backspace}{Backspace}');
        expect(campo().value).toBe('0,00');
        expect(aoMudar).toHaveBeenLastCalledWith(0);
        await userEvent.type(campo(), '{Backspace}');
        expect(campo().value).toBe('');
        expect(aoMudar).toHaveBeenLastCalledWith(null);
    });

    it('apagar a vírgula tira o último dígito', async () => {
        const aoMudar = vi.fn();
        render(<FormularioDinheiro inicial={5490} aoMudar={aoMudar} />);
        await userEvent.pointer({ target: campo(), offset: 3, keys: '[MouseLeft]' });
        await userEvent.keyboard('{Backspace}');
        expect(aoMudar).toHaveBeenLastCalledWith(549);
    });

    it('não tem violação critical nem serious do axe', async () => {
        const { container } = render(<FormularioDinheiro inicial={5490} aoMudar={vi.fn()} />);
        await conferirAcessibilidade(container);
    });
});
