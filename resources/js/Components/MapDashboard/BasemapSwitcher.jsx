import { basemaps } from '../../data/mapConfig.jsx';

export default function BasemapSwitcher({ activeBasemap, onChange }) {
    return (
        <div className="absolute right-4 top-[76px] z-[500] flex overflow-hidden rounded-lg border border-slate-200 bg-white/95 shadow-sm backdrop-blur lg:right-[372px]">
            {Object.entries(basemaps).map(([id, item]) => {
                const Icon = item.icon;

                return (
                    <button
                        className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold transition ${activeBasemap === id ? 'bg-rose-700 text-white' : 'text-slate-600 hover:bg-slate-50'}`}
                        key={id}
                        type="button"
                        onClick={() => onChange(id)}
                    >
                        <Icon size={14} />
                        {item.label}
                    </button>
                );
            })}
        </div>
    );
}
