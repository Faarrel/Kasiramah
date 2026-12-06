import { Banknote, Blocks, ChevronRight, Database, Gift, Info, Landmark, LayoutGrid, MonitorSmartphone, NotebookPen, Package, Percent, Printer, QrCode, Store, Table2, Tags, UserCog, UserRound, Users, type LucideIcon } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { toast } from '../../components/ui/Toast';
import { useNavigate } from 'react-router-dom';
import { Page } from '../../components/layout/Page';
import { Dialog } from '../../components/ui/Dialog';
import { PillTabs } from '../../components/ui/PillTabs';
import { useSettings, useTerms } from '../../hooks/useSettings';
import { useCan } from '../../store/session';
import type { ModuleName } from '../../types';
import { BackupSettings } from './BackupSettings';
import { DiscountEditor, StaffEditor, TableEditor, UserEditor, VoucherEditor } from './editors';
import { ModulesEditor } from './ModulesEditor';
import { PrinterSettings } from './PrinterSettings';
import { SettingsSaved, About, AppearanceForm, BankForm, LoyaltyForm, QrisForm, QuickNotesForm, StoreForm, TaxForm } from './SettingsForms';

type Tab = 'kelola' | 'bisnis' | 'aplikasi';
interface Row { tab: Tab; icon: LucideIcon; title: string; desc: string; to?: string; panel?: () => ReactNode; module?: ModuleName; owner?: boolean; wide?: boolean }

export function PengaturanPage() {
  const s = useSettings()!;
  const t = useTerms();
  const nav = useNavigate();
  const owner = useCan('editSettings');
  const [tab, setTab] = useState<Tab>('kelola');
  const [open, setOpen] = useState<Row>();
  const rows: Row[] = [
    { tab: 'kelola', icon: Tags, title: 'Kelola Kategori', desc: 'Tambah, edit, dan hapus kategori produk', to: '/produk?tab=kategori' },
    { tab: 'kelola', icon: Package, title: t.manage, desc: `Daftar ${t.lower}, harga, stok`, to: '/produk' },
    { tab: 'kelola', icon: Percent, title: 'Kelola Diskon', desc: 'Atur jenis dan nilai diskon', panel: DiscountEditor, owner: true },
    { tab: 'kelola', icon: UserCog, title: 'Kelola Kasir', desc: 'Tambah, edit, dan hapus data kasir', panel: UserEditor, owner: true },
    { tab: 'kelola', icon: Users, title: 'Kelola Pelanggan', desc: 'Data pelanggan dan member', to: '/pelanggan' },
    { tab: 'kelola', icon: Printer, title: 'Kelola Printer', desc: 'Atur printer, header, dan footer struk', panel: PrinterSettings, wide: true },
    { tab: 'kelola', icon: QrCode, title: 'Kelola QRIS', desc: 'Atur kode QRIS untuk pembayaran digital', panel: QrisForm, owner: true },
    { tab: 'bisnis', icon: Blocks, title: 'Jenis Usaha dan Modul', desc: 'Pilih fitur yang dipakai', panel: ModulesEditor, owner: true, wide: true },
    { tab: 'bisnis', icon: Store, title: 'Toko', desc: 'Nama, alamat, telepon, logo', panel: StoreForm, owner: true },
    { tab: 'bisnis', icon: Landmark, title: s.business.modules.service ? 'Pajak dan Service' : 'Pajak', desc: 'Tarif, nama, dan pembulatan', panel: TaxForm, owner: true },
    { tab: 'bisnis', icon: Table2, title: 'Meja', desc: 'Daftar meja dan area', panel: TableEditor, owner: true, module: 'tables' },
    { tab: 'bisnis', icon: Banknote, title: 'Rekening Transfer', desc: 'Bank untuk pembayaran transfer', panel: BankForm, owner: true },
    { tab: 'bisnis', icon: Gift, title: 'Loyalitas', desc: 'Poin belanja dan penukaran', panel: LoyaltyForm, owner: true, module: 'members' },
    { tab: 'bisnis', icon: Tags, title: 'Voucher', desc: 'Kode promo dan masa berlaku', panel: VoucherEditor, owner: true },
    { tab: 'bisnis', icon: UserRound, title: 'Petugas', desc: 'Orang yang mengerjakan layanan', panel: StaffEditor, owner: true, module: 'staff' },
    { tab: 'bisnis', icon: NotebookPen, title: 'Catatan Cepat', desc: 'Pilihan cepat untuk catatan item', panel: QuickNotesForm, owner: true },
    { tab: 'aplikasi', icon: Database, title: 'Data dan Backup', desc: 'Export, import, dan hapus data', panel: BackupSettings, owner: true },
    { tab: 'aplikasi', icon: MonitorSmartphone, title: 'Tampilan', desc: 'Mode ringkas', panel: AppearanceForm },
    { tab: 'aplikasi', icon: Info, title: 'Tentang', desc: 'Versi aplikasi', panel: About },
  ].filter((r) => r.tab === tab && (!r.module || s.business.modules[r.module as ModuleName]) && (!r.owner || owner)) as Row[];
  const Panel = open?.panel;
  return (
    <Page title="Pengaturan" tabs={<PillTabs label="Tab pengaturan" value={tab} onChange={setTab} items={[{ key: 'kelola', label: 'Kelola' }, { key: 'bisnis', label: 'Bisnis' }, { key: 'aplikasi', label: 'Aplikasi' }]} />}>
      <ul className="grid max-w-3xl gap-2">
        {rows.map((r) => (
          <li key={r.title}><button type="button" onClick={() => (r.to ? nav(r.to) : setOpen(r))} className="lift flex w-full items-center gap-3 rounded-card bg-white p-3 text-left">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-pill bg-accent-300 text-accent-700"><r.icon size={18} /></span>
            <span className="min-w-0 flex-1"><span className="block text-sm font-bold">{r.title}</span><span className="block truncate text-xs font-medium text-ink-500">{r.desc}</span></span>
            <ChevronRight size={16} className="text-ink-500" />
          </button></li>
        ))}
        {!owner && <li className="flex items-center gap-2 px-1 text-xs font-medium text-ink-600"><LayoutGrid size={14} />Pengaturan lain hanya untuk pemilik.</li>}
      </ul>
      <Dialog open={!!open} onOpenChange={(o) => !o && setOpen(undefined)} title={open?.title ?? ''} width={open?.wide ? 760 : 480}>
        <SettingsSaved.Provider value={() => { toast(`${open?.title} berhasil disimpan`); setOpen(undefined); }}>{Panel && <Panel />}</SettingsSaved.Provider>
      </Dialog>
    </Page>
  );
}
