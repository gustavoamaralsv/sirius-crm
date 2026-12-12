import Link from "next/link";
import { LayoutDashboard, Users } from "lucide-react";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen lg:flex">
      <aside className="bg-navy-900 text-slate-200 lg:sticky lg:top-0 lg:h-screen lg:w-60 lg:shrink-0">
        <div className="flex items-center gap-3 px-5 py-4 lg:py-6">
          <span aria-hidden className="grid h-9 w-9 place-items-center rounded-lg bg-white text-sm font-bold text-navy-900">S</span>
          <div><p className="font-semibold leading-tight text-white">Sirius CRM</p><p className="text-xs text-slate-400">Sirius Advisory</p></div>
        </div>
        <nav aria-label="Navegação principal" className="hidden px-3 lg:block">
          <ul className="space-y-1 text-sm">
            <li><Link aria-current="page" href="/" className="flex items-center gap-2.5 rounded-lg bg-white/10 px-3 py-2 font-medium text-white"><Users className="h-4 w-4" />Contatos</Link></li>
            <li><span className="flex items-center gap-2.5 px-3 py-2 text-slate-500"><LayoutDashboard className="h-4 w-4" />Relatórios (em breve)</span></li>
          </ul>
        </nav>
      </aside>
      <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
    </div>
  );
}
