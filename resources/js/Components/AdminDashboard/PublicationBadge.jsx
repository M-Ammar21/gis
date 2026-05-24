import { publicationBadge } from '../../utils/adminDashboard';

export default function PublicationBadge({ value }) {
    const badge = publicationBadge(value);

    return <span className={`rounded px-2 py-1 text-xs font-semibold ${badge.className}`}>{badge.label}</span>;
}
