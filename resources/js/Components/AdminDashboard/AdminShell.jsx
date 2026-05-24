import { Link } from '@inertiajs/react';
import { BarChart3, Database, FolderKanban, Map } from 'lucide-react';
import { Button } from '@/Components/ui/button';

const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
    { id: 'datasets', label: 'Dataset & Import', icon: FolderKanban },
    { id: 'geodata', label: 'Data Spasial', icon: Database },
];

export default function AdminShell({ activeSection, children, onSectionChange }) {
    return (
        <main className="min-h-screen bg-slate-100 text-slate-950">
            <aside className="fixed bottom-0 left-0 top-0 hidden w-64 border-r border-slate-200 bg-white xl:block">
                <div className="border-b border-slate-200 px-5 py-5">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-rose-700">Admin GIS</p>
                    <h1 className="mt-1 text-lg font-semibold">Manajemen Infrastruktur</h1>
                </div>
                <nav className="space-y-1 p-3">
                    {navItems.map((item) => {
                        const Icon = item.icon;

                        return (
                            <Button
                                className="w-full justify-start gap-3"
                                key={item.id}
                                type="button"
                                variant={activeSection === item.id ? 'default' : 'ghost'}
                                onClick={() => onSectionChange(item.id)}
                            >
                                <Icon size={17} />
                                {item.label}
                            </Button>
                        );
                    })}
                </nav>
                <div className="absolute bottom-4 left-3 right-3">
                    <Button asChild className="w-full gap-2" variant="outline">
                        <Link href="/">
                            <Map size={16} />
                            Buka dashboard peta
                        </Link>
                    </Button>
                </div>
            </aside>

            <section className="xl:pl-64">
                <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 px-4 py-4 backdrop-blur md:px-8">
                    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                        <div>
                            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-rose-700">Tanpa auth untuk fase frontend</p>
                            <h2 className="text-xl font-semibold">Admin Data Spasial</h2>
                        </div>
                        <div className="flex flex-wrap gap-2 xl:hidden">
                            {navItems.map((item) => (
                                <Button
                                    key={item.id}
                                    size="sm"
                                    type="button"
                                    variant={activeSection === item.id ? 'default' : 'outline'}
                                    onClick={() => onSectionChange(item.id)}
                                >
                                    {item.label}
                                </Button>
                            ))}
                        </div>
                    </div>
                </header>
                <div className="p-4 md:p-8">{children}</div>
            </section>
        </main>
    );
}
