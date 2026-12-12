"use client";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import type { Contact } from "../../domain/entities/contact";
import { formatDate, formatWhatsapp } from "../labels";

export function MessageDialog({ contact, onClose }: { contact: Contact | null; onClose: () => void }) {
  return (
    <Dialog open={!!contact} onOpenChange={(o) => !o && onClose()}>
      {contact && (
        <DialogContent title="Mensagem do cliente" description={`${contact.fullName} · ${formatWhatsapp(contact.whatsapp)} · ${formatDate(contact.createdAt)}`}>
          <p className="whitespace-pre-wrap rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm leading-relaxed">{contact.message}</p>
        </DialogContent>
      )}
    </Dialog>
  );
}
