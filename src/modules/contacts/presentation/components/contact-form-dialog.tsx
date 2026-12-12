"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input, Label, Textarea } from "@/components/ui/field";
import { contactFormSchema, type ContactFormValues } from "@/lib/validations/contact-form";

interface Props { open: boolean; onOpenChange: (o: boolean) => void; onSubmit: (v: ContactFormValues) => Promise<void> }

export function ContactFormDialog({ open, onOpenChange, onSubmit }: Props) {
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema), defaultValues: { fullName: "", whatsapp: "", message: "" },
  });
  const close = (o: boolean) => { if (!o) reset(); onOpenChange(o); };
  const submit = handleSubmit(async (v) => {
    try { await onSubmit(v); toast.success("Contato cadastrado com sucesso."); reset(); onOpenChange(false); }
    catch { toast.error("Não foi possível salvar o contato. Tente novamente."); }
  });
  const err = (m?: string) => m && <p role="alert" className="mt-1 text-xs text-red-700">{m}</p>;
  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent title="Novo contato" description="Registre um potencial cliente que entrou em contato.">
        <form onSubmit={submit} noValidate className="space-y-4">
          <div><Label htmlFor="fullName">Nome completo</Label>
            <Input id="fullName" autoComplete="off" aria-invalid={!!errors.fullName} {...register("fullName")} />{err(errors.fullName?.message)}</div>
          <div><Label htmlFor="whatsapp">WhatsApp</Label>
            <Input id="whatsapp" inputMode="tel" placeholder="5511999999999" aria-invalid={!!errors.whatsapp} {...register("whatsapp")} />{err(errors.whatsapp?.message)}</div>
          <div><Label htmlFor="message">Mensagem do cliente</Label>
            <Textarea id="message" aria-invalid={!!errors.message} {...register("message")} />{err(errors.message?.message)}</div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => close(false)}>Cancelar</Button>
            <Button type="submit" disabled={isSubmitting}>{isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}Salvar contato</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
