"use client";
import { AlertTriangle, Info } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import type { Contact } from "../../domain/entities/contact";
import { CATEGORY_LABEL, PRIORITY_LABEL, PRIORITY_TONE, formatDate } from "../labels";

export function AnalysisDialog({ contact, onClose }: { contact: Contact | null; onClose: () => void }) {
  const a = contact?.analysis;
  return (
    <Dialog open={!!contact} onOpenChange={(o) => !o && onClose()}>
      {contact && a && (
        <DialogContent title="Análise do contato" description={`${contact.fullName} · analisado em ${formatDate(a.analyzedAt)}`}>
          <dl className="grid grid-cols-2 gap-4 text-sm">
            <div><dt className="text-slate-500">Categoria</dt><dd className="mt-1 font-medium">{CATEGORY_LABEL[a.category]}</dd></div>
            <div><dt className="text-slate-500">Prioridade</dt><dd className="mt-1"><Badge tone={PRIORITY_TONE[a.priority]}>{PRIORITY_LABEL[a.priority]}</Badge></dd></div>
          </dl>
          <h3 className="mt-5 text-sm font-medium text-slate-800">Resposta comercial sugerida</h3>
          <p className="mt-1.5 whitespace-pre-wrap rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm leading-relaxed">{a.suggestedResponse}</p>
          <p className="mt-3 flex items-start gap-2 text-xs text-slate-600"><Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            Sugestão para a equipe comercial. Esta mensagem não foi enviada ao cliente.</p>
          {a.source === "mock" && (
            <p className="mt-2 flex items-start gap-2 rounded-lg bg-amber-50 p-2.5 text-xs text-amber-900">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              Resultado simulado por regras fixas de desenvolvimento. Não foi gerado por IA.</p>
          )}
        </DialogContent>
      )}
    </Dialog>
  );
}
