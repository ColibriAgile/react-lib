import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { conferirAcessibilidade } from './axe';
import { Button } from './Button';

describe('Button (TC-06)', () => {
    it('emite cm-btn na variante secundária, sem a classe da principal', () => {
        render(<Button variante="secundario">Cancelar</Button>);
        const botao = screen.getByRole('button', { name: 'Cancelar' });
        expect(botao.className).toBe('cm-btn');
        expect(botao.getAttribute('type')).toBe('button');
    });

    it('emite cm-btn e cm-btn--primary na variante principal e repassa as props de <button>', () => {
        render(
            <Button variante="principal" type="submit" disabled className="extra">
                Salvar
            </Button>,
        );
        const botao = screen.getByRole('button', { name: 'Salvar' });
        expect(botao.classList.contains('cm-btn')).toBe(true);
        expect(botao.classList.contains('cm-btn--primary')).toBe(true);
        expect(botao.classList.contains('extra')).toBe(true);
        expect(botao.getAttribute('type')).toBe('submit');
        expect((botao as HTMLButtonElement).disabled).toBe(true);
    });

    it('não tem violação critical nem serious do axe nas 2 variantes', async () => {
        const { container } = render(
            <div>
                <Button variante="secundario">Cancelar</Button>
                <Button variante="principal">Salvar</Button>
            </div>,
        );
        await conferirAcessibilidade(container);
    });
});
