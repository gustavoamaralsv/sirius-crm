"use client";
import * as React from "react";
import * as D from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export const Dialog = D.Root;
export function DialogContent({ className, children, title, description, ...p }: React.ComponentProps<typeof D.Content> & { title: string; description?: string }) {
  return (
    <D.Portal>
      <D.Overlay className="fixed inset-0 z-40 bg-slate-900/50" />
      <D.Content {...p} aria-describedby={description ? undefined : undefined}
        className={cn("fixed left-1/2 top-1/2 z-50 max-h-[90vh] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-xl border border-slate-200 bg-white p-6 shadow-xl", className)}>
        <D.Title className="text-lg font-semibold text-navy-900">{title}</D.Title>
        <D.Description className={description ? "mt-1 text-sm text-slate-600" : "sr-only"}>{description ?? title}</D.Description>
        <div className="mt-4">{children}</div>
        <D.Close aria-label="Fechar" className="absolute right-4 top-4 rounded-md p-1 text-slate-500 hover:bg-slate-100"><X className="h-4 w-4" /></D.Close>
      </D.Content>
    </D.Portal>
  );
}
