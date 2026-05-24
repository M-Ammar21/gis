import { LocateFixed, RotateCcw } from 'lucide-react';
import { useMap } from 'react-leaflet';
import { DEFAULT_CENTER, DEFAULT_ZOOM } from '../../data/mapConfig.jsx';

export function ResetViewButton() {
    const map = useMap();

    return (
        <button
            className="inline-flex h-9 w-9 items-center justify-center border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:bg-slate-50"
            title="Reset view"
            type="button"
            onClick={() => map.flyTo(DEFAULT_CENTER, DEFAULT_ZOOM)}
        >
            <RotateCcw size={17} />
        </button>
    );
}

export function LocateButton() {
    const map = useMap();

    return (
        <button
            className="inline-flex h-9 w-9 items-center justify-center border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:bg-slate-50"
            title="Fokus Indonesia"
            type="button"
            onClick={() => map.flyTo([-0.5, 117.0], 5)}
        >
            <LocateFixed size={17} />
        </button>
    );
}
