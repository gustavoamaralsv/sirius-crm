"use client";
import { useMemo, useState } from "react";
import { AlertCircle, Database, Inbox, Loader2, Plus, Search } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, NativeSelect } from "@/components/ui/field";
import type { Contact } from "../../domain/entities/contact";
import { CONTACT_STATUSES, isContactStatus, type ContactStatus } from "../../domain/value-objects/contact-status";
import { useContacts } from "../hooks/use-contacts";
import { STATUS_LABEL } from "../labels";
import { AnalysisDialog } from "./analysis-dialog";
import { ContactFormDialog } from "./contact-form-dialog";
import { ContactsTable } from "./contacts-table";
import { MessageDialog } from "./message-dialog";
import { SummaryCards } from "./summary-cards";

export function ContactsDashboard() {
  const s = useContacts();
  const [formOpen, setFormOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<ContactStatus | "ALL">("ALL");
  const [msg, setMsg] = useState<Contact | null>(null);
  const [analysisId, setAnalysisId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return s.contacts.filter((c) => (statusFilter === "ALL" || c.status === statusFilter) &&
      (!q || c.fullName.toLowerCase().includes(q) || c.whatsapp.includes(q.replace(/\D/g, "") || "\u0000") || c.message.toLowerCase().includes(q)));
  }, [s.contacts, query, statusFilter]);
  const analysisContact = s.contacts.find((c) => c.id === analysisId) ?? null;

  const analyze = async (c: Contact) => {
    const ok = await s.analyze(c.id);
    if (ok) { toast.success(`Análise de ${c.fullName} concluída.`); setAnalysisId(c.id); }
    else toast.error("Não foi possível analisar o contato.");
  };
  const changeStatus = (id: string, st: ContactStatus) =>
    s.changeStatus(id, st).then(() => toast.success("Status atualizado.")).catch(() => toast.error("Não foi possível atualizar o status."));

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-navy-900">Contatos</h1>
          <p className="mt-1 text-sm text-slate-600">Acompanhe os potenciais clientes e qualifique cada contato com análise de IA.</p>
        </div>
        <Button onClick={() => setFormOpen(true)}><Plus className="h-4 w-4" />Novo contato</Button>
      </header>

      <SummaryCards summary={s.summary} loading={s.loading} />

      <section className="rounded-xl border border-slate-200 bg-white shadow-sm" aria-label="Lista de contatos">
        <div className="flex flex-wrap items-center gap-3 border-b border-slate-200 p-4">
          <div className="relative min-w-52 flex-1">
            <Search aria-hidden className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <Input aria-label="Buscar contatos" placeholder="Buscar por nome, WhatsApp ou mensagem" className="pl-9" value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <NativeSelect aria-label="Filtrar por status" className="h-10" value={statusFilter}
            onChange={(e) => setStatusFilter(isContactStatus(e.target.value) ? e.target.value : "ALL")}>
            <option value="ALL">Todos os status</option>
            {CONTACT_STATUSES.map((st) => <option key={st} value={st}>{STATUS_LABEL[st]}</option>)}
          </NativeSelect>
        </div>

        {s.loading ? (
          <div role="status" className="flex items-center justify-center gap-2 p-12 text-sm text-slate-600"><Loader2 className="h-4 w-4 animate-spin" />Carregando contatos…</div>
        ) : s.loadError ? (
          <div role="alert" className="flex flex-col items-center gap-3 p-12 text-center text-sm text-red-800">
            <AlertCircle className="h-6 w-6" />{s.loadError}<Button variant="outline" onClick={() => void s.reload()}>Tentar novamente</Button></div>
        ) : s.contacts.length === 0 ? (
          <div className="flex flex-col items-center gap-3 p-12 text-center">
            <Inbox className="h-8 w-8 text-slate-400" />
            <p className="font-medium text-navy-900">Nenhum contato cadastrado</p>
            <p className="max-w-sm text-sm text-slate-600">Cadastre o primeiro contato ou carregue exemplos fictícios para conhecer o painel.</p>
            <div className="flex gap-2"><Button onClick={() => setFormOpen(true)}>Novo contato</Button>
              <Button variant="outline" onClick={() => void s.loadSeed()}>Carregar dados fictícios</Button></div>
          </div>
        ) : filtered.length === 0 ? (
          <p className="p-12 text-center text-sm text-slate-600">Nenhum contato corresponde aos filtros aplicados.</p>
        ) : (
          <ContactsTable contacts={filtered} analyzing={s.analyzing} errors={s.analysisErrors}
            onStatus={changeStatus} onAnalyze={(id) => { const c = s.contacts.find((x) => x.id === id); if (c) void analyze(c); }}
            onViewMessage={setMsg} onViewAnalysis={(c) => setAnalysisId(c.id)} />
        )}
      </section>

      <p className="flex items-center gap-2 text-xs text-slate-500"><Database className="h-3.5 w-3.5" />
        Armazenamento ativo: localStorage deste navegador. Nenhuma mensagem é enviada aos clientes.</p>

      <ContactFormDialog open={formOpen} onOpenChange={setFormOpen} onSubmit={s.create} />
      <MessageDialog contact={msg} onClose={() => setMsg(null)} />
      <AnalysisDialog contact={analysisContact?.analysis ? analysisContact : null} onClose={() => setAnalysisId(null)} />
    </div>
  );
}
