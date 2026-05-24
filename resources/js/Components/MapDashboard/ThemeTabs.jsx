import { themes } from '../../data/mapConfig.jsx';

export default function ThemeTabs({ activeTheme, onChange, variant = 'panel' }) {
    if (variant === 'navbar') {
        return (
            <div className="flex rounded-lg border border-slate-200 bg-slate-100 p-1">
                {themes.map((theme) => (
                    <button
                        className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                            activeTheme === theme.id ? 'bg-white text-rose-700 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                        }`}
                        key={theme.id}
                        type="button"
                        onClick={() => onChange(theme.id)}
                    >
                        {theme.label}
                    </button>
                ))}
            </div>
        );
    }

    return (
        <div className="flex border-b border-slate-200">
            {themes.map((theme) => (
                <button
                    className={`-mb-px flex-1 border-b-2 px-3 py-2.5 text-sm font-semibold transition-colors ${
                        activeTheme === theme.id
                            ? 'border-rose-700 text-rose-700'
                            : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700'
                    }`}
                    key={theme.id}
                    type="button"
                    onClick={() => onChange(theme.id)}
                >
                    {theme.label}
                </button>
            ))}
        </div>
    );
}
