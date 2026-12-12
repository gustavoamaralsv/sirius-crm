import type { PipelineSummary } from "../../domain/summary";

export function SummaryCards({ summary, loading }: { summary: PipelineSummary; loading: boolean }) {
  const items = [
    { label: "Total de contatos", value: summary.total, bar: "bg-navy-700" },
    { label: "Novos", value: summary.new, bar: "bg-blue-500" },
    { label: "Em andamento", value: summary.inProgress, bar: "bg-amber-500" },
    { label: "Concluídos", value: summary.completed, bar: "bg-emerald-500" },
  ];
  return (
    <section aria-label="Resumo do funil" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {items.map((i) => (
        <div key={i.label} className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className={`h-1 ${i.bar}`} />
          <div className="p-4"><p className="text-sm text-slate-600">{i.label}</p>
            <p className="mt-1 text-3xl font-semibold tabular-nums text-navy-900">{loading ? "–" : i.value}</p></div>
        </div>
      ))}
    </section>
  );
}
