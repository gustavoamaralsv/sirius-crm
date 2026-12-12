"use client";
import { Eye, Loader2, RotateCcw, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { NativeSelect } from "@/components/ui/field";
import type { Contact } from "../../domain/entities/contact";
import { CONTACT_STATUSES, type ContactStatus } from "../../domain/value-objects/contact-status";
import { CATEGORY_LABEL, PRIORITY_LABEL, PRIORITY_TONE, STATUS_LABEL, STATUS_TONE, formatDate, formatWhatsapp } from "../labels";

interface Props {
  contacts: Contact[]; analyzing: ReadonlySet<string>; errors: Record<string, string>;
  onStatus: (id: string, s: ContactStatus) => void; onAnalyze: (id: string) => void;
  onViewMessage: (c: Contact) => void; onViewAnalysis: (c: Contact) => void;
}

export function ContactsTable({ contacts, analyzing, errors, onStatus, onAnalyze, onViewMessage, onViewAnalysis }: Props) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[980px] text-left text-sm">
        <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
          <tr>{["Nome", "WhatsApp", "Mensagem", "Status", "Categoria (IA)", "Prioridade (IA)", "Criado em", "Ações"].map((h) => (
            <th key={h} scope="col" className="px-4 py-3 font-medium">{h}</th>))}</tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {contacts.map((c) => {
            const busy = analyzing.has(c.id);
            const error = errors[c.id];
            return (
              <tr key={c.id} className="align-top hover:bg-slate-50/60">
                <td className="px-4 py-3 font-medium text-navy-900">{c.fullName}</td>
                <td className="whitespace-nowrap px-4 py-3 tabular-nums">{formatWhatsapp(c.whatsapp)}</td>
                <td className="max-w-[220px] px-4 py-3">
                  <p className="truncate text-slate-700" title={c.message}>{c.message}</p>
                  <button onClick={() => onViewMessage(c)} className="mt-0.5 text-xs font-medium text-navy-600 underline-offset-2 hover:underline">Ver mensagem completa</button>
                </td>
                <td className="px-4 py-3">
                  <Badge tone={STATUS_TONE[c.status]} className="mb-1.5">{STATUS_LABEL[c.status]}</Badge>
                  <NativeSelect aria-label={`Alterar status de ${c.fullName}`} value={c.status} className="block h-8 text-xs"
                    onChange={(e) => onStatus(c.id, e.target.value as ContactStatus)}>
                    {CONTACT_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
                  </NativeSelect>
                </td>
                <td className="px-4 py-3">{c.analysis ? CATEGORY_LABEL[c.analysis.category] : <span className="text-slate-400">Não analisado</span>}</td>
                <td className="px-4 py-3">{c.analysis ? <Badge tone={PRIORITY_TONE[c.analysis.priority]}>{PRIORITY_LABEL[c.analysis.priority]}</Badge> : <span className="text-slate-400">–</span>}</td>
                <td className="whitespace-nowrap px-4 py-3 text-slate-600">{formatDate(c.createdAt)}</td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" variant={error ? "destructive" : "default"} disabled={busy} onClick={() => onAnalyze(c.id)}>
                      {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : error ? <RotateCcw className="h-3.5 w-3.5" /> : <Sparkles className="h-3.5 w-3.5" />}
                      {busy ? "Analisando…" : error ? "Tentar novamente" : c.analysis ? "Reanalisar" : "Analisar com IA"}
                    </Button>
                    {c.analysis && <Button size="sm" variant="outline" onClick={() => onViewAnalysis(c)}><Eye className="h-3.5 w-3.5" />Ver análise</Button>}
                  </div>
                  {error && <p role="alert" className="mt-1.5 max-w-[220px] text-xs text-red-700">{error}</p>}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
