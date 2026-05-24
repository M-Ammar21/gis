export default function PanelShell({ children, grow = false }) {
    return <section className={`border border-slate-200/80 bg-white/96 p-4 backdrop-blur ${grow ? 'min-h-0 flex-1 overflow-y-auto' : ''}`}>{children}</section>;
}
