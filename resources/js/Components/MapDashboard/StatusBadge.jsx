import { getStatusMeta } from '../../utils/mapDashboard';

export default function StatusBadge({ status }) {
    const meta = getStatusMeta(status);

    return <span className={`rounded px-2 py-1 text-xs font-semibold ${meta.bg} ${meta.text}`}>{meta.label}</span>;
}
