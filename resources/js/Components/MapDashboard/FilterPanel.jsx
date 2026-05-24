import { ChevronDown, Filter, RotateCcw, Search } from 'lucide-react';
import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { attributeLabel, attributeValue } from '../../utils/mapDashboard';

export default function FilterPanel({ filters, features = [], isOpen = false, onOpenChange, onReset, onUpdate }) {
    const attributeKeys = getAttributeKeys(features);
    const attributeValues = getAttributeValues(features, filters.attributeKey);
    const hasActive =
        filters.attributeKey !== 'all' ||
        filters.attributeValue !== 'all' ||
        filters.keyword !== '';

    return (
        <div>
            <button
                className="flex min-h-12 w-full items-center justify-between gap-3 px-4 py-2.5 text-left"
                type="button"
                onClick={() => onOpenChange?.(!isOpen)}
            >
                <span className="flex items-center gap-2">
                    <Filter className="text-rose-700" size={15} />
                    <span className="text-sm font-semibold text-slate-700">Filter</span>
                    {hasActive && <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />}
                </span>
                <ChevronDown
                    className={`text-slate-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                    size={15}
                />
            </button>

            {isOpen && (
                <div className="space-y-3 px-4 pb-4">
                    <div className="grid grid-cols-2 gap-2">
                        <FilterField label="Kolom atribut">
                            <Select value={filters.attributeKey} onValueChange={(value) => onUpdate('attributeKey', value)}>
                                <SelectTrigger className="h-8 min-w-0 w-full rounded-md bg-background px-2 text-xs">
                                    <SelectValue placeholder="Kolom atribut" />
                                </SelectTrigger>
                                <SelectContent
                                    align="start"
                                    className="!max-h-48 w-[var(--radix-select-trigger-width)] max-w-[260px]"
                                    viewportClassName="max-h-48 overflow-y-auto"
                                >
                                    <SelectItem className="py-1 text-xs" value="all">
                                        <span className="block max-w-[210px] truncate">Semua kolom</span>
                                    </SelectItem>
                                    {attributeKeys.map((key) => (
                                        <SelectItem className="py-1 text-xs" key={key} value={key}>
                                            <span className="block max-w-[210px] truncate">{attributeLabel(key)}</span>
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </FilterField>
                        <FilterField label="Nilai atribut">
                            <Select
                                disabled={filters.attributeKey === 'all'}
                                value={filters.attributeValue}
                                onValueChange={(value) => onUpdate('attributeValue', value)}
                            >
                                <SelectTrigger className="h-8 min-w-0 w-full rounded-md bg-background px-2 text-xs">
                                    <SelectValue placeholder="Nilai atribut" />
                                </SelectTrigger>
                                <SelectContent
                                    align="start"
                                    className="!max-h-48 w-[var(--radix-select-trigger-width)] max-w-[260px]"
                                    viewportClassName="max-h-48 overflow-y-auto"
                                >
                                    <SelectItem className="py-1 text-xs" value="all">
                                        <span className="block max-w-[210px] truncate">Semua nilai</span>
                                    </SelectItem>
                                    {attributeValues.map((value) => (
                                        <SelectItem className="py-1 text-xs" key={value} value={value}>
                                            <span className="block max-w-[210px] truncate">{value}</span>
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </FilterField>
                    </div>
                    <FilterField label="Kata kunci">
                        <div className="relative">
                            <Search className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" size={14} />
                            <Input
                                className="h-8 bg-background pl-8 text-xs"
                                placeholder="Cari nama objek atau isi atribut"
                                type="search"
                                value={filters.keyword}
                                onChange={(e) => onUpdate('keyword', e.target.value)}
                            />
                        </div>
                    </FilterField>
                    <Button className="h-7 gap-1.5 px-2 text-xs text-muted-foreground" type="button" variant="ghost" onClick={onReset}>
                        <RotateCcw size={12} />
                        Reset filter
                    </Button>
                </div>
            )}
        </div>
    );
}

function getAttributeKeys(features) {
    const keys = new Set();

    features.forEach((feature) => {
        Object.entries(feature.properties ?? {}).forEach(([key, value]) => {
            if (value !== null && value !== undefined && value !== '' && !['description', 'import_id'].includes(key)) {
                keys.add(key);
            }
        });
    });

    return Array.from(keys).sort((a, b) => attributeLabel(a).localeCompare(attributeLabel(b)));
}

function getAttributeValues(features, key) {
    if (!key || key === 'all') {
        return [];
    }

    const values = new Set();

    features.forEach((feature) => {
        const value = feature.properties?.[key];

        if (value !== null && value !== undefined && value !== '') {
            values.add(attributeValue(value));
        }
    });

    return Array.from(values)
        .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
        .slice(0, 250);
}

function FilterField({ label, children }) {
    return (
        <div className="space-y-1.5">
            <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</Label>
            {children}
        </div>
    );
}
