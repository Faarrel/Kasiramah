import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderApp, setup } from '../../test/render';
import { useCart } from '../../store/cart';
import { KasirPage } from './KasirPage';
import { PaymentDialog } from './PaymentDialog';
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
    expect(within(menu()).getAllByText('2').length).toBeGreaterThan(0);
    // decrease from the card down to zero removes the line
    fireEvent.click(within(menu()).getByRole('button', { name: 'Kurangi Espresso' }));
    fireEvent.click(within(menu()).getByRole('button', { name: 'Kurangi Espresso' }));
    expect(useCart.getState().lines).toHaveLength(0);
    expect(within(panel()).queryByText('Espresso')).toBeNull();
  });

  it('Simpan Bon and Bayar are disabled when the cart is empty', async () => {
    const s = await setup();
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

    fireEvent.click(within(panel()).getByRole('button', { name: 'Tambah Diskon' }));
    fireEvent.change(await screen.findByLabelText('Persen diskon'), { target: { value: '10' } });
    fireEvent.click(screen.getByRole('button', { name: 'Simpan' }));
    expect(await within(panel()).findByRole('button', { name: 'Diskon 10%' })).toBeInTheDocument();
    expect(within(panel()).getAllByText('Rp13.500').length).toBeGreaterThan(0);
    fireEvent.click(within(panel()).getByRole('button', { name: 'Diskon 10%' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Hapus' }));
    expect(useCart.getState().lines[0].discount).toBeUndefined();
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

describe('PaymentDialog', () => {
  it('enables the button only when fully paid', async () => {
    const s = await setup({ tax: 10 });
    const p = (await db.products.get('p1'))!;
    act(() => useCart.getState().add(p, [], 2)); // 30.000 + 10% = 33.000
    const user = (await db.users.get('u1'))!;
    renderApp(<PaymentDialog draft={cartToDraft(useCart.getState(), user, s)} onClose={() => {}} onPaid={() => {}} />, s);
    expect((await screen.findAllByText('Rp33.000')).length).toBeGreaterThan(0);
    const btn = screen.getByRole('button', { name: 'Proses Pembayaran' });
    expect(btn).toBeDisabled();
    fireEvent.change(screen.getByLabelText('Uang diterima'), { target: { value: '20.000' } });
    expect(btn).toBeDisabled();
    fireEvent.change(screen.getByLabelText('Uang diterima'), { target: { value: '50.000' } });
    await waitFor(() => expect(btn).toBeEnabled());
    expect(screen.getByText('Rp17.000')).toBeInTheDocument(); // change
  });
});
