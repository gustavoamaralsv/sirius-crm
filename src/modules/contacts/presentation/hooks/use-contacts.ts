"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnalyzeContact } from "@/modules/ai-analysis/application/analyze-contact";
import { HttpAnalysisGateway } from "@/modules/ai-analysis/infrastructure/http-analysis-gateway";
import { CreateContact } from "../../application/use-cases/create-contact";
import { ListContacts } from "../../application/use-cases/list-contacts";
import { SaveContactAnalysis } from "../../application/use-cases/save-contact-analysis";
import { UpdateContactStatus } from "../../application/use-cases/update-contact-status";
import type { Contact, NewContactInput } from "../../domain/entities/contact";
import { summarizePipeline } from "../../domain/summary";
import type { ContactStatus } from "../../domain/value-objects/contact-status";
import { LocalStorageContactRepository } from "../../infrastructure/repositories/local-storage-contact-repository";
import { SEED_CONTACTS } from "./seed";

/** Composition root do cliente: aqui se escolhe a persistência ativa (localStorage). */
export function useContacts() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState<ReadonlySet<string>>(new Set());
  const [analysisErrors, setAnalysisErrors] = useState<Record<string, string>>({});
  const inFlight = useRef(new Set<string>());

  const uc = useMemo(() => {
    if (typeof window === "undefined") return null;
    const repo = new LocalStorageContactRepository();
    return {
      create: new CreateContact(repo), list: new ListContacts(repo), status: new UpdateContactStatus(repo),
      save: new SaveContactAnalysis(repo), analyze: new AnalyzeContact(repo, new HttpAnalysisGateway()),
    };
  }, []);

  const reload = useCallback(async () => {
    if (!uc) return;
    try { setContacts(await uc.list.execute()); setLoadError(null); }
    catch { setLoadError("Não foi possível carregar os contatos salvos."); }
    finally { setLoading(false); }
  }, [uc]);
  useEffect(() => { void reload(); }, [reload]);

  const create = useCallback(async (input: NewContactInput) => { await uc!.create.execute(input); await reload(); }, [uc, reload]);
  const changeStatus = useCallback(async (id: string, s: ContactStatus) => { await uc!.status.execute(id, s); await reload(); }, [uc, reload]);
  const loadSeed = useCallback(async () => { for (const c of SEED_CONTACTS) await uc!.create.execute(c); await reload(); }, [uc, reload]);

  const analyze = useCallback(async (id: string): Promise<boolean> => {
    if (!uc || inFlight.current.has(id)) return false; // evita requisições duplicadas
    inFlight.current.add(id);
    setAnalyzing(new Set(inFlight.current));
    setAnalysisErrors((e) => Object.fromEntries(Object.entries(e).filter(([k]) => k !== id)));
    try {
      const analysis = await uc.analyze.execute(id);
      await uc.save.execute(id, analysis);
      await reload();
      return true;
    } catch (e) {
      setAnalysisErrors((m) => ({ ...m, [id]: e instanceof Error ? e.message : "Falha ao analisar o contato." }));
      return false;
    } finally {
      inFlight.current.delete(id);
      setAnalyzing(new Set(inFlight.current));
    }
  }, [uc, reload]);

  const summary = useMemo(() => summarizePipeline(contacts), [contacts]);
  return { contacts, summary, loading, loadError, reload, analyzing, analysisErrors, create, changeStatus, analyze, loadSeed };
}
