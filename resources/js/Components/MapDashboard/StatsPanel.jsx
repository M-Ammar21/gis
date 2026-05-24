import { CheckCircle2, CircleAlert, Clock3 } from 'lucide-react';

const rows = [
    { label: 'Selesai / Fungsional', key: 'complete', Icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'Proses / Terbatas', key: 'inProgress', Icon: Clock3, color: 'text-rose-600', bg: 'bg-rose-50' },
    { label: 'Belum / Terputus', key: 'blocked', Icon: CircleAlert, color: 'text-red-500', bg: 'bg-red-50' },
];

export default function StatsPanel({ stats }) {
    return (
        <section className="mb-5">
            <div className="mb-3 flex items-center justify-between">
                <div>
                    <h2 className="text-sm font-semibold text-slate-900">Statistik</h2>
                    <p className="text-xs text-slate-400">Mengikuti filter &amp; layer aktif</p>
                </div>
                <span className="rounded-full bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-700">
                    {stats.average}% rata-rata
                </span>
            </div>

            <div className="mb-3 flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-4 py-3">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">Total objek</span>
                <span className="text-2xl font-bold text-slate-900">{stats.total}</span>
            </div>

            <div className="space-y-1.5">
                {rows.map(({ label, key, Icon, color, bg }) => (
                    <div className={`flex items-center justify-between rounded-md px-3 py-2 ${bg}`} key={key}>
                        <span className={`flex items-center gap-2 text-xs font-medium ${color}`}>
                            <Icon size={13} />
                            {label}
                        </span>
                        <span className={`text-sm font-bold ${color}`}>{stats[key]}</span>
                    </div>
                ))}
            </div>
        </section>
    );
}
