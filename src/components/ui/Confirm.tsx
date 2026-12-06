import { useState } from 'react';
import { create } from 'zustand';
import { db } from '../../db/schema';
import { Button } from './Button';
import { Dialog } from './Dialog';
import { Field, Input } from './Field';

interface Req { back?: HTMLElement | null; title: string; message?: string; confirmLabel?: string; danger?: boolean; typeToConfirm?: string; ownerPin?: boolean; input?: { label: string; placeholder?: string; required?: boolean }; resolve: (v: false | string) => void }
const useConfirm = create<{ req?: Req }>(() => ({}));

/** Promise-based confirm. Resolves to false when canceled, or the typed input ('' when there is none). */
export function ask(o: Omit<Req, 'resolve' | 'back'>): Promise<false | string> {
  // Remember the trigger: it sits in a dialog hidden while the confirm is open, so focus is returned by hand.
  return new Promise((resolve) => useConfirm.setState({ req: { ...o, resolve, back: document.activeElement as HTMLElement | null } }));
}
export const confirm = async (o: Omit<Req, 'resolve' | 'back'>) => (await ask(o)) !== false;

export function ConfirmHost() {
  const req = useConfirm((s) => s.req);
  const [text, setText] = useState('');
  const [pin, setPin] = useState('');
  const [err, setErr] = useState('');
  const close = (v: false | string) => {
    req?.resolve(v); useConfirm.setState({ req: undefined }); setText(''); setPin(''); setErr('');
    const back = req?.back;
    setTimeout(() => { if (back?.isConnected) back.focus(); }, 30); // after Radix finishes its own focus handling
  };
  const ok = async () => {
    if (!req) return;
    if (req.typeToConfirm && text.trim() !== req.typeToConfirm) return setErr(`Ketik "${req.typeToConfirm}" untuk melanjutkan.`);
    if (req.input?.required && !text.trim()) return setErr(`${req.input.label} wajib diisi.`);
    if (req.ownerPin) {
      const owners = await db.users.filter((u) => u.role === 'owner').toArray();
      if (!owners.some((u) => u.pin === pin)) return setErr('PIN pemilik salah.');
    }
    close(text.trim());
  };
  return (
    <Dialog open={!!req} onOpenChange={(o) => !o && close(false)} title={req?.title ?? ''} description={req?.message} width={420} className="confirm-dialog"
      footer={<><Button variant="white" className="flex-1 bg-gray-100" onClick={() => close(false)}>Batal</Button>
        <Button variant={req?.danger ? 'danger' : 'primary'} className="flex-1" onClick={ok}>{req?.confirmLabel ?? 'Ya, lanjut'}</Button></>}>
      <form className="flex flex-col gap-3" onSubmit={(e) => { e.preventDefault(); ok(); }}>
        {req?.input && <Field label={req.input.label} required={req.input.required}><Input autoFocus value={text} placeholder={req.input.placeholder} onChange={(e) => setText(e.target.value)} /></Field>}
        {req?.typeToConfirm && <Field label={`Ketik "${req.typeToConfirm}"`}><Input autoFocus value={text} onChange={(e) => setText(e.target.value)} /></Field>}
        {req?.ownerPin && <Field label="PIN Pemilik"><Input type="password" inputMode="numeric" autoComplete="off" maxLength={6} value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))} /></Field>}
        {err && <p role="alert" className="rounded-input bg-danger-400/25 px-3 py-2 text-xs font-semibold">{err}</p>}
        <button type="submit" hidden />
      </form>
    </Dialog>
  );
}
