import * as React from "react";
import { cn } from "@/lib/utils";

const base = "w-full rounded-lg border border-slate-300 bg-white px-3 text-sm placeholder:text-slate-400 disabled:opacity-50 aria-[invalid=true]:border-red-500";
export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...p }, ref) => <input ref={ref} className={cn(base, "h-10", className)} {...p} />);
Input.displayName = "Input";
export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...p }, ref) => <textarea ref={ref} className={cn(base, "min-h-28 py-2", className)} {...p} />);
Textarea.displayName = "Textarea";
export const NativeSelect = React.forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement>>(
  ({ className, ...p }, ref) => <select ref={ref} className={cn(base, "h-9 w-auto pr-8", className)} {...p} />);
NativeSelect.displayName = "NativeSelect";
export const Label = (p: React.LabelHTMLAttributes<HTMLLabelElement>) => (
  <label {...p} className={cn("mb-1.5 block text-sm font-medium text-slate-800", p.className)} />
);
