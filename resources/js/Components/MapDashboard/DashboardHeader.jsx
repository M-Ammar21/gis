import { Link } from "@inertiajs/react";
import { FileText, FolderKanban, LogIn, MapPin, MapPinned } from "lucide-react";
import { portalProfile } from "../../data/geoportal";

export default function DashboardHeader() {
    return (
        <header className="pointer-events-none absolute left-0 right-0 top-0 z-[500]">
            <div className="pointer-events-auto border-b border-slate-200/80 bg-white/95 px-4 py-3 shadow-sm backdrop-blur">
                <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:items-center">
                    <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-rose-700 shadow-sm">
                            <MapPin className="text-white" size={15} />
                        </div>
                        <div className="min-w-0">
                            <h1 className="truncate text-sm font-semibold text-slate-900">
                                {portalProfile.name}
                            </h1>
                            <p className="truncate text-xs text-slate-400">
                                {portalProfile.region}
                            </p>
                        </div>
                    </div>
                    <nav
                        aria-label="Navigasi viewer"
                        className="grid w-full grid-cols-3 gap-1 lg:w-auto lg:min-w-[360px]"
                    >
                        <NavItem
                            href="/catalog"
                            icon={FolderKanban}
                            label="Dataset"
                        />
                        <NavItem
                            active
                            href="/"
                            icon={MapPinned}
                            label="Viewer"
                        />
                        <NavItem
                            href="/catalog#dokumen-administrasi"
                            icon={FileText}
                            label="Dokumen"
                        />
                    </nav>
                    <div className="flex justify-start lg:justify-end">
                        <Link
                            className="inline-flex h-10 min-w-[96px] items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm outline-none transition hover:border-rose-200 hover:text-rose-700 focus-visible:ring-2 focus-visible:ring-rose-600 focus-visible:ring-offset-2"
                            href="/login"
                        >
                            <LogIn size={15} />
                            <span>Login</span>
                        </Link>
                    </div>
                </div>
            </div>
        </header>
    );
}

function NavItem({ active = false, href, icon: Icon, label }) {
    const className = `inline-flex h-10 min-w-0 items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold outline-none transition focus-visible:ring-2 focus-visible:ring-rose-600 focus-visible:ring-offset-2 ${
        active
            ? "bg-rose-50 text-rose-700 ring-1 ring-rose-100"
            : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"
    }`;

    return (
        <Link className={className} href={href}>
            <Icon size={15} />
            <span className="truncate">{label}</span>
        </Link>
    );
}
