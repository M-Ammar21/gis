import { Popup } from 'react-leaflet';
import { Button } from '@/Components/ui/button';
import { featureAttributeRows } from '../../utils/mapDashboard';

export default function FeaturePopup({ feature, onOpenDetail }) {
    const rows = featureAttributeRows(feature, { limit: 4 });

    return (
        <Popup>
            <div className="w-64 space-y-3">
                <div>
                    <p className="text-sm font-semibold text-slate-950">{feature.name}</p>
                    <p className="text-xs text-slate-500">{feature.category}</p>
                </div>
                {rows.length > 0 && (
                    <div className="space-y-1.5 border-y border-slate-100 py-2">
                        {rows.map((row) => (
                            <div className="grid grid-cols-[88px_minmax(0,1fr)] gap-2 text-xs" key={row.key}>
                                <span className="truncate font-medium text-slate-500">{row.label}</span>
                                <span className="truncate text-right font-semibold text-slate-800">{row.value}</span>
                            </div>
                        ))}
                    </div>
                )}
                <Button
                    className="w-full"
                    size="sm"
                    type="button"
                    onClick={() => onOpenDetail(feature)}
                >
                    Lihat detail
                </Button>
            </div>
        </Popup>
    );
}
