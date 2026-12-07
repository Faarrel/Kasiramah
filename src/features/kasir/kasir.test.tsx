import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderApp, setup } from '../../test/render';
import { useCart } from '../../store/cart';
import { KasirPage } from './KasirPage';
import { PaymentDialog } from './PaymentDialog';
import { pickDiscount, voucherProblem } from './OrderFooterExtras';
import { cartToDraft } from './draft';
import { db } from '../../db/schema';

const panel = () => screen.getByRole('complementary');
const menu = () => screen.getByText('Pilih Menu').closest('div')!.parentElement!;

describe('Kasir', () => {
  it('menu card and cart line stay in sync', async () => {
    const s = await setup();
    renderApp(<KasirPage />, s);
    await screen.findByText('Espresso');
    fireEvent.click(within(menu()).getAllByRole('button', { name: 'Tambah Espresso' }).at(-1)!);
    await within(panel()).findByText('Espresso');
    // increase from the cart, then check the card stepper
    fireEvent.click(within(panel()).getByRole('button', { name: 'Tambah Espresso' }));
    expect(useCart.getState().lines[0].quantity).toBe(2);
    expect(within(menu()).getAllByText('02').length).toBeGreaterThan(0);
    // decrease from the card down to zero removes the line
    fireEvent.click(within(menu()).getByRole('button', { name: 'Kurangi Espresso' }));
    fireEvent.click(within(menu()).getByRole('button', { name: 'Kurangi Espresso' }));
    expect(useCart.getState().lines).toHaveLength(0);
    expect(within(panel()).queryByText('Espresso')).toBeNull();
  });

  it('Simpan Bon and Bayar are disabled when the cart is empty', async () => {
    const s = await setup({ modules: { openBill: true } });
    renderApp(<KasirPage />, s);
    expect(await within(panel()).findByRole('button', { name: /Simpan Bon/ })).toBeDisabled();
    expect(within(panel()).getByRole('button', { name: 'Bayar' })).toBeDisabled();
    await screen.findByText('Espresso');
    fireEvent.click(within(menu()).getAllByRole('button', { name: 'Tambah Espresso' }).at(-1)!);
    expect(within(panel()).getByRole('button', { name: 'Bayar' })).toBeEnabled();
  });

  it('line chips save and clear a note and a discount', async () => {
    const s = await setup();
    renderApp(<KasirPage />, s);
    await screen.findByText('Espresso');
    fireEvent.click(within(menu()).getAllByRole('button', { name: 'Tambah Espresso' }).at(-1)!);
    fireEvent.click(await within(panel()).findByRole('button', { name: 'Tambah Catatan' }));
    fireEvent.change(await screen.findByLabelText('Catatan item'), { target: { value: 'Tanpa gula' } });
    fireEvent.click(screen.getByRole('button', { name: 'Simpan' }));
    expect(await within(panel()).findByRole('button', { name: 'Tanpa gula' })).toBeInTheDocument();
    expect(useCart.getState().lines[0].note).toBe('Tanpa gula');
    fireEvent.click(within(panel()).getByRole('button', { name: 'Tanpa gula' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Hapus' }));
    expect(await within(panel()).findByRole('button', { name: 'Tambah Catatan' })).toBeInTheDocument();
    expect(within(panel()).queryByRole('button', { name: 'Tambah Diskon' })).toBeNull();
  });

  it('with openBill off there is no Simpan Bon and no order line, Bayar fills the row', async () => {
    const s = await setup({ type: 'toko' });
    renderApp(<KasirPage />, s);
    await screen.findByText('Espresso');
    expect(screen.queryByRole('button', { name: /Simpan Bon/ })).toBeNull();
    expect(screen.queryByText('Pesanan Aktif')).toBeNull();
    expect(within(panel()).getByRole('button', { name: 'Bayar' })).toHaveClass('flex-1');
    expect(within(panel()).getByRole('button', { name: 'Bayar' }).parentElement!.children).toHaveLength(1);
  });

  it('with stock off no stock text shows on menu cards', async () => {
    const s = await setup({ modules: { stock: false } });
    renderApp(<KasirPage />, s);
    await screen.findByText('Nasi Goreng');
    expect(screen.queryByText(/Stok:/)).toBeNull();
  });

  it('with stock on cards show stock text', async () => {
    const s = await setup();
    renderApp(<KasirPage />, s);
    expect(await screen.findByText('Stok: 10 pcs')).toBeInTheDocument();
    expect(screen.getByText('Stok: ∞')).toBeInTheDocument();
  });
});

describe('pickDiscount', () => {
  const v1 = { type: 'percent' as const, value: 10, code: 'A' }, v2 = { type: 'amount' as const, value: 5000, code: 'B' };
  const d1 = { type: 'percent' as const, value: 5, label: 'Member' }, d2 = { type: 'amount' as const, value: 2000, label: 'Promo' };
  it('keeps one voucher and one discount, discount first', () => {
    let s = pickDiscount([], v1);
    s = pickDiscount(s, d1);
    expect(s).toEqual([d1, v1]);
    s = pickDiscount(s, v2);
    expect(s).toEqual([d1, v2]);
    s = pickDiscount(s, d2);
    expect(s).toEqual([d2, v2]);
    expect(pickDiscount(s, v2)).toEqual([d2]);
  });
});

describe('voucherProblem', () => {
  const v = { id: 'v', code: 'HEMAT', type: 'percent' as const, value: 10, usedCount: 0, active: true };
  it('explains why a voucher cannot be used', () => {
    expect(voucherProblem(v, 1000)).toBe('');
    expect(voucherProblem({ ...v, minPurchase: 50000 }, 40000)).toBe('min Rp50.000');
    expect(voucherProblem({ ...v, usageLimit: 2, usedCount: 2 }, 1000)).toBe('kuota habis');
    expect(voucherProblem({ ...v, validTo: '2026-01-31' }, 1000, '2026-02-01T08:00:00Z')).toBe('berakhir');
  });
});

describe('PaymentDialog', () => {
  it('needs a method first, then enables the button only when fully paid', async () => {
    const s = await setup({ tax: 10 });
    const p = (await db.products.get('p1'))!;
    act(() => useCart.getState().add(p, [], 2)); // 30.000 + 10% = 33.000
    const user = (await db.users.get('u1'))!;
    renderApp(<PaymentDialog draft={cartToDraft(useCart.getState(), user, s)} onClose={() => {}} onPaid={() => {}} />, s);
    expect((await screen.findAllByText('Rp33.000')).length).toBeGreaterThan(0);
    expect(screen.queryByLabelText('Uang diterima')).toBeNull(); // no method preselected
    expect(screen.getByRole('button', { name: 'Pilih metode pembayaran dulu' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'Tunai' }));
    const btn = screen.getByRole('button', { name: 'Proses Pembayaran' });
    expect(btn).toBeDisabled();
    fireEvent.change(screen.getByLabelText('Uang diterima'), { target: { value: '20.000' } });
    expect(btn).toBeDisabled();
    fireEvent.change(screen.getByLabelText('Uang diterima'), { target: { value: '50.000' } });
    await waitFor(() => expect(btn).toBeEnabled());
    expect(screen.getByText('Rp17.000')).toBeInTheDocument(); // change
  });
});
