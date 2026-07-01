import { useState } from 'react';
import { useSetTransactionDetails } from '../api/hooks/useTransactions';
import type { Transaction } from './types';
import './txnNames.css';

/** Title + notes editor for the transaction detail sidebar. Saves via the
 *  details mutation; empty fields clear (sent as null).
 *
 *  `onSaved` fires with the saved fields on success. ActivityView fetches
 *  transactions manually (not via TanStack Query), so the mutation's own cache
 *  invalidation never refreshes it — without this callback the save persisted
 *  but the open sidebar + list showed stale data, making it look like a no-op. */
export function TxnDetailsEditor({
  transaction,
  onSaved,
}: {
  transaction: Transaction;
  onSaved?: (fields: { customTitle: string | null; notes: string | null }) => void;
}) {
  const [title, setTitle] = useState(transaction.customTitle ?? '');
  const [notes, setNotes] = useState(transaction.notes ?? '');
  const mutation = useSetTransactionDetails();

  const dirty = title !== (transaction.customTitle ?? '') || notes !== (transaction.notes ?? '');
  const onSave = () => {
    if (!dirty || mutation.isPending) return;
    const fields = {
      customTitle: title.trim() === '' ? null : title.trim(),
      notes: notes.trim() === '' ? null : notes.trim(),
    };
    mutation.mutate(
      { id: transaction.id, ...fields },
      { onSuccess: () => onSaved?.(fields) },
    );
  };

  return (
    <div className="txn-sidebar-section">
      <div className="label">Title &amp; notes</div>
      <input
        className="txn-detail-input"
        aria-label="Title"
        placeholder={transaction.description}
        maxLength={200}
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
      <textarea
        className="txn-detail-notes"
        aria-label="Notes"
        placeholder="Add a note…"
        maxLength={2000}
        rows={3}
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
      />
      <button
        type="button"
        className="btn-primary"
        disabled={!dirty || mutation.isPending}
        onClick={onSave}
      >{mutation.isPending ? 'Saving…' : 'Save title & notes'}</button>
      {mutation.isError && (
        <div className="txn-detail-msg err">Couldn't save — try again.</div>
      )}
      {mutation.isSuccess && !dirty && (
        <div className="txn-detail-msg ok">Saved ✓</div>
      )}
    </div>
  );
}
