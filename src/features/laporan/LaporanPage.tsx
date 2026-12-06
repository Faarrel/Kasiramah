import { Download } from 'lucide-react';
import { useState } from 'react';
import { Page } from '../../components/layout/Page';
import { Button } from '../../components/ui/Button';
import { Input, Select } from '../../components/ui/Field';
import { PillTabs } from '../../components/ui/PillTabs';
import { Skeleton } from '../../components/ui/Skeleton';
import { useCan } from '../../store/session';
import { CatatanTab } from './CatatanTab';
import { ExportDialog } from './ExportDialog';
import { PERIOD_LABEL, periodRange, type PeriodKey } from './period';
import { RingkasanTab } from './RingkasanTab';
import { TransaksiTab } from './TransaksiTab';
import { useReportData } from './useReportData';

type Tab = 'transaksi' | 'catatan' | 'ringkasan';

export function LaporanPage() {
  const [tab, setTab] = useState<Tab>('transaksi');
  const [period, setPeriod] = useState<PeriodKey>('today');
  const [custom, setCustom] = useState({ from: '', to: '' });
  const [txFilter, setTxFilter] = useState({ q: '', method: '', cashier: '', canceled: false });
  const [exp, setExp] = useState(false);
  const canExport = useCan('exportReport');
  const { from, to } = periodRange(period, custom);
  const data = useReportData(from, to);
  const label = period === 'custom' ? `${custom.from || '...'} s.d. ${custom.to || '...'}` : PERIOD_LABEL[period];
  return (
    <Page title="Laporan"
      tabs={<PillTabs label="Tab laporan" value={tab} onChange={setTab} items={[{ key: 'transaksi', label: 'Transaksi' }, { key: 'catatan', label: 'Catatan' }, { key: 'ringkasan', label: 'Ringkasan' }]} />}
      actions={<>
        <Select aria-label="Periode" className="h-10 w-auto rounded-pill bg-white" value={period} onChange={(v) => setPeriod(v as PeriodKey)}>
          {(Object.keys(PERIOD_LABEL) as PeriodKey[]).map((k) => <option key={k} value={k}>{PERIOD_LABEL[k]}</option>)}
        </Select>
        {period === 'custom' && <>
          <Input aria-label="Dari tanggal" type="date" className="h-10 w-auto rounded-pill bg-white" value={custom.from} onChange={(e) => setCustom({ ...custom, from: e.target.value })} />
          <Input aria-label="Sampai tanggal" type="date" className="h-10 w-auto rounded-pill bg-white" value={custom.to} onChange={(e) => setCustom({ ...custom, to: e.target.value })} />
        </>}
        {canExport && <Button className="h-10 rounded-pill text-sm" icon={<Download size={16} />} disabled={!data} onClick={() => setExp(true)}>Export</Button>}
      </>}>
      {!data ? <div className="grid grid-cols-1 gap-3 md:grid-cols-3">{Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-24" />)}</div>
        : tab === 'transaksi' ? <TransaksiTab data={data} filter={txFilter} setFilter={setTxFilter} />
        : tab === 'catatan' ? <CatatanTab data={data} />
        : <RingkasanTab data={data} from={from} to={to} />}
      {data && canExport && <ExportDialog open={exp} onOpenChange={setExp} tab={tab} data={data} periodLabel={label} txFilter={txFilter} />}
    </Page>
  );
}
