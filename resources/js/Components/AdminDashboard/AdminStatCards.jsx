import { CheckCircle2, Database, FilePenLine } from 'lucide-react';
import { Card, CardContent } from '@/Components/ui/card';

export default function AdminStatCards({ isLoading = false, stats }) {
    const cards = [
        ['Total objek', stats.total, Database, 'text-slate-700'],
        ['Layer', stats.layers ?? 0, Database, 'text-slate-700'],
        ['Published', stats.published, CheckCircle2, 'text-emerald-700'],
        ['Draft', stats.draft, FilePenLine, 'text-slate-600'],
    ];

    return (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {cards.map(([label, value, Icon, color]) => (
                <Card key={label}>
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <p className="text-sm font-medium text-muted-foreground">{label}</p>
                            <Icon className={color} size={19} />
                        </div>
                        {isLoading ? (
                            <div className="mt-4 h-8 w-20 animate-pulse rounded bg-slate-100" />
                        ) : (
                            <p className="mt-3 text-3xl font-semibold text-foreground">{value}</p>
                        )}
                    </CardContent>
                </Card>
            ))}
        </div>
    );
}
