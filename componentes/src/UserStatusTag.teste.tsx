import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { conferirAcessibilidade } from './axe';
import { InviteStatus } from './InviteStatus';
import { UserStatusTag } from './UserStatusTag';

describe('UserStatusTag', () => {
    it('ativo em sucesso; desativado apagado', () => {
        const { rerender } = render(<UserStatusTag situacao="ativo" />);
        expect(screen.getByText('Ativo').className).toBe('cm-tag cm-tag--success');
        rerender(<UserStatusTag situacao="desativado" />);
        expect(screen.getByText('Desativado').className).toBe('cm-tag cm-tag--muted');
    });

    it('aceita outros rótulos', () => {
        render(<UserStatusTag situacao="ativo" rotulos={{ ativo: 'Active' }} />);
        expect(screen.getByText('Active')).toBeTruthy();
    });
});

describe('InviteStatus', () => {
    const agora = new Date('2026-11-27T15:00:00-03:00');

    it('pendente: a etiqueta e quando expira', () => {
        const { container } = render(<InviteStatus expiraEm="2026-11-30T15:00:00-03:00" agora={agora} />);
        expect(screen.getByText('Pendente').className).toBe('cm-tag');
        expect(container.querySelector('.cr-situacao__detalhe')?.textContent).toBe('expira em 3 dias');
    });

    it('expira amanhã', () => {
        render(<InviteStatus expiraEm="2026-11-28T14:00:00-03:00" agora={agora} />);
        expect(screen.getByText('expira amanhã')).toBeTruthy();
    });

    it('expirado: em aviso, com quando expirou', () => {
        render(<InviteStatus expiraEm="2026-11-22T15:00:00-03:00" agora={agora} />);
        expect(screen.getByText('Expirado').className).toBe('cm-tag cm-tag--warning');
        expect(screen.getByText('expirou há 5 dias')).toBeTruthy();
    });

    it('em outro idioma', () => {
        render(
            <InviteStatus
                expiraEm="2026-11-22T15:00:00-03:00"
                agora={agora}
                idioma="en"
                textos={{ expirado: 'Expired', expirou: (quando) => `expired ${quando}` }}
            />,
        );
        expect(screen.getByText('Expired')).toBeTruthy();
        expect(screen.getByText('expired 5 days ago')).toBeTruthy();
    });

    it('não tem violação critical nem serious do axe', async () => {
        const { container } = render(<InviteStatus expiraEm="2026-11-30T15:00:00-03:00" agora={agora} />);
        await conferirAcessibilidade(container);
    });
});
