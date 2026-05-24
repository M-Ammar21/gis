import { Card, CardContent, CardHeader, CardTitle } from '@/Components/ui/card';

export default function ActivityLog({ activities = [], isLoading = false }) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Aktivitas terakhir</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
                {isLoading && <ActivitySkeleton />}
                {!isLoading && activities.length === 0 && (
                    <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50 p-3">
                        <p className="text-sm font-semibold text-slate-700">Belum ada aktivitas</p>
                        <p className="mt-1 text-xs text-slate-500">Aktivitas admin akan tampil di sini.</p>
                    </div>
                )}
                {!isLoading && activities.map((item) => (
                    <div className="border-l-2 border-rose-700 pl-3" key={item.id}>
                        <p className="text-sm font-semibold text-slate-800">{item.title}</p>
                        <p className="text-xs text-slate-500">
                            {item.actor} / {item.time}
                        </p>
                    </div>
                ))}
            </CardContent>
        </Card>
    );
}

function ActivitySkeleton() {
    return (
        <>
            {Array.from({ length: 4 }).map((_, index) => (
                <div className="border-l-2 border-slate-200 pl-3" key={index}>
                    <div className="h-4 w-40 animate-pulse rounded bg-slate-200" />
                    <div className="mt-2 h-3 w-28 animate-pulse rounded bg-slate-100" />
                </div>
            ))}
        </>
    );
}
