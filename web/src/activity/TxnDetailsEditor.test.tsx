import { describe, it, expect, vi } from 'vitest';
import userEvent from '@testing-library/user-event';
import { screen, waitFor } from '@testing-library/react';
import { renderWithProviders as render } from '../test/renderWithProviders';
import { installFetchMock, jsonResponse } from '../test/mockFetch';
import { TxnDetailsEditor } from './TxnDetailsEditor';

const txn = { id: 't1', description: 'SHUFERSAL', customTitle: null, notes: null } as any;

describe('TxnDetailsEditor', () => {
  it('PATCHes title + notes on save', async () => {
    const calls: any[] = [];
    installFetchMock({
      'PATCH /api/transactions/t1/details': (body: any) => { calls.push(body); return { ok: true }; },
    });
    render(<TxnDetailsEditor transaction={txn} />);
    const user = userEvent.setup();
    await user.type(screen.getByLabelText(/title/i), 'Lunch with Sara');
    await user.type(screen.getByLabelText(/notes/i), 'work trip');
    await user.click(screen.getByRole('button', { name: /save/i }));
    expect(calls).toContainEqual({ customTitle: 'Lunch with Sara', notes: 'work trip' });
  });

  it('save is disabled until something changes', async () => {
    installFetchMock({ 'PATCH /api/transactions/t1/details': () => ({ ok: true }) });
    render(<TxnDetailsEditor transaction={txn} />);
    expect(screen.getByRole('button', { name: /save/i })).toBeDisabled();
  });

  it('calls onSaved with the entered fields after a successful save', async () => {
    installFetchMock({ 'PATCH /api/transactions/t1/details': () => ({ ok: true }) });
    const onSaved = vi.fn();
    render(<TxnDetailsEditor transaction={txn} onSaved={onSaved} />);
    const user = userEvent.setup();
    await user.type(screen.getByLabelText(/title/i), 'אבא');
    await user.click(screen.getByRole('button', { name: /save/i }));
    await waitFor(() =>
      expect(onSaved).toHaveBeenCalledWith({ customTitle: 'אבא', notes: null }));
  });

  it('surfaces an error and does not call onSaved when the save fails', async () => {
    installFetchMock({
      'PATCH /api/transactions/t1/details': () => jsonResponse(500, { error: 'boom' }),
    });
    const onSaved = vi.fn();
    render(<TxnDetailsEditor transaction={txn} onSaved={onSaved} />);
    const user = userEvent.setup();
    await user.type(screen.getByLabelText(/title/i), 'x');
    await user.click(screen.getByRole('button', { name: /save/i }));
    await waitFor(() =>
      expect(screen.getByText(/couldn.t save/i)).toBeInTheDocument());
    expect(onSaved).not.toHaveBeenCalled();
  });
});
