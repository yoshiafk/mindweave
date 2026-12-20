"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Check,
  ExternalLink,
  HeartHandshake,
  Loader2,
  Pause,
  Phone,
  Play,
  Plus,
  RotateCcw,
  Trash2,
  Wind,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  BREATHING_PATTERNS,
  CRISIS_HELPLINES,
  GROUNDING_STEPS,
  type BreathingPatternId,
  type SupportLanguage,
} from "@/lib/crisis-resources";
import { usePreferences, useUpdatePreferences } from "@/hooks/use-preferences";
import { triggerHaptic } from "@/lib/haptics";
import type { SafetyPlanContact, SafetyPlanData } from "@/types";
import { cn } from "@/lib/utils";

export type CalmResetTab = "breathe" | "plan" | "help";

interface CalmResetDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialTab?: CalmResetTab;
}

const EMPTY_PLAN: SafetyPlanData = {
  warningSigns: [],
  calmingActions: [],
  trustedContacts: [],
  reasonsToStayGrounded: [],
};

function normalizePlan(plan?: SafetyPlanData | null): SafetyPlanData {
  if (!plan) return { ...EMPTY_PLAN };
  return {
    warningSigns: Array.isArray(plan.warningSigns) ? [...plan.warningSigns] : [],
    calmingActions: Array.isArray(plan.calmingActions) ? [...plan.calmingActions] : [],
    trustedContacts: Array.isArray(plan.trustedContacts)
      ? plan.trustedContacts.map((c) => ({ ...c }))
      : [],
    reasonsToStayGrounded: Array.isArray(plan.reasonsToStayGrounded)
      ? [...plan.reasonsToStayGrounded]
      : [],
  };
}

function getPhaseState(patternId: BreathingPatternId, elapsedSeconds: number) {
  const pattern = BREATHING_PATTERNS[patternId];
  const cyclePos = elapsedSeconds % pattern.cycleSeconds;
  let acc = 0;
  for (const phase of pattern.phases) {
    if (cyclePos < acc + phase.seconds) {
      return {
        phase,
        secondsLeft: phase.seconds - (cyclePos - acc),
      };
    }
    acc += phase.seconds;
  }
  const fallback = pattern.phases[0];
  return { phase: fallback, secondsLeft: fallback.seconds };
}

function CalmResetDrawerBody({
  initialTab,
  initialPlan,
  uiLang,
  onClose,
}: {
  initialTab: CalmResetTab;
  initialPlan?: SafetyPlanData | null;
  uiLang: SupportLanguage;
  onClose: () => void;
}) {
  const prefersReducedMotion = useReducedMotion();
  const updatePreferences = useUpdatePreferences();

  const [tab, setTab] = useState<CalmResetTab>(initialTab);

  // Breathing timer state
  const [patternId, setPatternId] = useState<BreathingPatternId>("box");
  const [isBreathing, setIsBreathing] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  // 5-4-3-2-1 Grounding checklist
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});

  // Safety Plan state
  const [plan, setPlan] = useState<SafetyPlanData>(() => normalizePlan(initialPlan));
  const [newWarning, setNewWarning] = useState("");
  const [newAction, setNewAction] = useState("");
  const [newReason, setNewReason] = useState("");
  const [contactName, setContactName] = useState("");
  const [contactRelation, setContactRelation] = useState("");
  const [contactPhone, setContactPhone] = useState("");

  useEffect(() => {
    if (!isBreathing) return;
    const id = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [isBreathing]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const currentPattern = BREATHING_PATTERNS[patternId];
  const { phase: currentPhase, secondsLeft } = getPhaseState(patternId, elapsedSeconds);

  const toggleGrounding = (id: string) => {
    triggerHaptic("selection");
    setCheckedSteps((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const addListItem = (
    field: "warningSigns" | "calmingActions" | "reasonsToStayGrounded",
    value: string,
    clear: () => void
  ) => {
    const trimmed = value.trim();
    if (!trimmed) return;
    if (plan[field].length >= 8) {
      toast.error(
        uiLang === "id"
          ? "Maksimal 8 poin untuk bagian ini."
          : "You can save up to 8 items in this section."
      );
      return;
    }
    setPlan((prev) => ({ ...prev, [field]: [...prev[field], trimmed] }));
    clear();
  };

  const removeListItem = (
    field: "warningSigns" | "calmingActions" | "reasonsToStayGrounded",
    index: number
  ) => {
    setPlan((prev) => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index),
    }));
  };

  const addContact = () => {
    const name = contactName.trim();
    const phone = contactPhone.trim();
    if (!name || !phone) {
      toast.error(
        uiLang === "id"
          ? "Isi nama dan nomor kontak terlebih dahulu."
          : "Add both a name and phone number or handle."
      );
      return;
    }
    if (plan.trustedContacts.length >= 5) {
      toast.error(
        uiLang === "id"
          ? "Maksimal 5 kontak tepercaya."
          : "You can save up to 5 trusted contacts."
      );
      return;
    }
    const next: SafetyPlanContact = {
      name,
      relation: contactRelation.trim(),
      phone,
    };
    setPlan((prev) => ({
      ...prev,
      trustedContacts: [...prev.trustedContacts, next],
    }));
    setContactName("");
    setContactRelation("");
    setContactPhone("");
  };

  const removeContact = (index: number) => {
    setPlan((prev) => ({
      ...prev,
      trustedContacts: prev.trustedContacts.filter((_, i) => i !== index),
    }));
  };

  const handleSavePlan = async () => {
    try {
      await updatePreferences.mutateAsync({ safetyPlan: plan });
      triggerHaptic("success");
      toast.success(
        uiLang === "id"
          ? "Rencana amanmu tersimpan."
          : "Your safety plan is saved."
      );
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : uiLang === "id"
            ? "Gagal menyimpan rencana aman."
            : "Could not save safety plan."
      );
    }
  };

  const idHelplines = CRISIS_HELPLINES.filter((h) => h.region === "id");
  const globalHelplines = CRISIS_HELPLINES.filter((h) => h.region === "global");

  const tabs: { id: CalmResetTab; label: string }[] = [
    { id: "breathe", label: uiLang === "id" ? "Tenangkan Diri" : "Breathe & Ground" },
    { id: "plan", label: uiLang === "id" ? "Rencana Aman" : "My Safety Plan" },
    { id: "help", label: uiLang === "id" ? "Hubungi Bantuan" : "Talk to Someone" },
  ];

  return (
    <motion.div
      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      className="fixed inset-0 z-[60] bg-black/40 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={uiLang === "id" ? "Tenangkan Diri dan Bantuan" : "Calm Reset and Support"}
    >
      <motion.div
        initial={prefersReducedMotion ? { opacity: 1 } : { y: 24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={prefersReducedMotion ? { opacity: 0 } : { y: 24, opacity: 0 }}
        transition={{ duration: 0.22, ease: "easeOut" }}
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-lg max-h-[90dvh] bg-background border border-border rounded-t-[28px] sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-5 pb-3 border-b border-border/60 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-brand-soft flex items-center justify-center text-brand">
              <HeartHandshake aria-hidden="true" className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-serif font-bold text-brand leading-tight">
                {uiLang === "id" ? "Ruang Tenang" : "Calm Reset"}
              </h2>
              <p className="text-[11px] text-muted-foreground">
                {uiLang === "id"
                  ? "Tarik napas pelan. Kamu tidak harus menghadapi ini sendirian."
                  : "Slow down for a moment. You do not have to carry this alone."}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={uiLang === "id" ? "Tutup" : "Close"}
            className="min-h-11 min-w-11 flex items-center justify-center rounded-full text-muted-foreground hover:text-foreground hover:bg-muted transition-colors -mr-2"
          >
            <X aria-hidden="true" className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Bar */}
        <div
          role="tablist"
          className="grid grid-cols-3 gap-1 p-1.5 mx-5 mt-3 rounded-xl bg-surface-sunken border border-border/60 shrink-0"
        >
          {tabs.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  triggerHaptic("selection");
                  setTab(item.id);
                }}
                className={cn(
                  "min-h-9 px-2 rounded-lg text-[11px] font-medium transition-colors leading-tight",
                  active
                    ? "bg-card text-brand border border-border/80 shadow-xs"
                    : "text-muted-foreground hover:text-foreground border border-transparent"
                )}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 py-4 pb-6">
          {tab === "breathe" && (
            <div className="flex flex-col gap-6">
              {/* Pattern Switcher */}
              <div className="grid grid-cols-2 gap-2">
                {(Object.keys(BREATHING_PATTERNS) as BreathingPatternId[]).map((id) => {
                  const p = BREATHING_PATTERNS[id];
                  const active = patternId === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        setPatternId(id);
                        setElapsedSeconds(0);
                        setIsBreathing(false);
                      }}
                      className={cn(
                        "p-3 rounded-2xl border text-left transition-colors",
                        active
                          ? "bg-brand-soft border-brand text-brand"
                          : "border-border text-muted-foreground hover:border-brand/40"
                      )}
                    >
                      <div className="text-xs font-semibold">{p.name[uiLang]}</div>
                      <div className="text-[11px] opacity-80">{p.summary[uiLang]}</div>
                    </button>
                  );
                })}
              </div>

              {/* Breathing Pacer */}
              <div className="flex flex-col items-center gap-4 py-4">
                <div className="relative w-44 h-44 flex items-center justify-center">
                  <motion.div
                    animate={
                      isBreathing && !prefersReducedMotion
                        ? { scale: currentPhase.scale }
                        : { scale: 1 }
                    }
                    transition={{
                      duration: isBreathing ? currentPhase.seconds : 0.4,
                      ease: "easeInOut",
                    }}
                    className="w-32 h-32 rounded-full bg-brand-soft border-2 border-brand/35 flex items-center justify-center"
                  >
                    <div className="w-24 h-24 rounded-full bg-brand/15 flex flex-col items-center justify-center text-center">
                      {isBreathing ? (
                        <>
                          <span className="text-xs font-semibold text-brand">
                            {currentPhase.label[uiLang]}
                          </span>
                          <span className="text-2xl font-serif font-bold text-foreground tabular-nums">
                            {secondsLeft}
                          </span>
                        </>
                      ) : (
                        <>
                          <Wind aria-hidden="true" className="w-5 h-5 text-brand mb-1" />
                          <span className="text-[11px] font-medium text-muted-foreground">
                            {uiLang === "id" ? "Siap?" : "Ready?"}
                          </span>
                        </>
                      )}
                    </div>
                  </motion.div>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    onClick={() => {
                      triggerHaptic("light");
                      setIsBreathing((prev) => !prev);
                    }}
                    className="bg-primary hover:bg-brand-hover text-primary-foreground rounded-full h-10 px-5 text-xs gap-2"
                  >
                    {isBreathing ? (
                      <>
                        <Pause aria-hidden="true" className="w-3.5 h-3.5" />
                        {uiLang === "id" ? "Jeda" : "Pause"}
                      </>
                    ) : (
                      <>
                        <Play aria-hidden="true" className="w-3.5 h-3.5" />
                        {uiLang === "id" ? "Mulai Napas" : "Start Breathing"}
                      </>
                    )}
                  </Button>
                  {elapsedSeconds > 0 && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setIsBreathing(false);
                        setElapsedSeconds(0);
                      }}
                      aria-label={uiLang === "id" ? "Ulangi" : "Reset timer"}
                      className="rounded-full h-10 w-10 p-0"
                    >
                      <RotateCcw aria-hidden="true" className="w-3.5 h-3.5" />
                    </Button>
                  )}
                </div>
                <p className="text-[11px] text-muted-foreground">
                  {currentPattern.name[uiLang]}: {currentPattern.summary[uiLang]}
                </p>
              </div>

              {/* 5-4-3-2-1 Grounding */}
              <div className="flex flex-col gap-2.5 border-t border-border/60 pt-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    {uiLang === "id" ? "Grounding 5-4-3-2-1" : "5-4-3-2-1 Grounding"}
                  </h3>
                  <span className="text-[11px] text-muted-foreground">
                    {Object.values(checkedSteps).filter(Boolean).length} / 5
                  </span>
                </div>
                <div className="flex flex-col gap-2">
                  {GROUNDING_STEPS.map((step) => {
                    const checked = Boolean(checkedSteps[step.id]);
                    return (
                      <button
                        key={step.id}
                        type="button"
                        aria-pressed={checked}
                        onClick={() => toggleGrounding(step.id)}
                        className={cn(
                          "w-full flex items-start gap-3 p-3 rounded-xl border text-left transition-colors",
                          checked
                            ? "bg-brand-soft/60 border-brand/40"
                            : "bg-surface-card border-border hover:border-brand/30"
                        )}
                      >
                        <span
                          className={cn(
                            "w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 border transition-colors",
                            checked
                              ? "bg-brand border-brand text-primary-foreground"
                              : "bg-muted border-border text-foreground"
                          )}
                        >
                          {checked ? <Check aria-hidden="true" className="w-3.5 h-3.5" /> : step.count}
                        </span>
                        <div className="flex flex-col gap-0.5">
                          <span className="text-xs font-semibold text-foreground">
                            {step.sense[uiLang]}
                          </span>
                          <span
                            className={cn(
                              "text-xs text-muted-foreground leading-relaxed",
                              checked && "line-through opacity-75"
                            )}
                          >
                            {step.prompt[uiLang]}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {tab === "plan" && (
            <div className="flex flex-col gap-5">
              <p className="text-xs text-muted-foreground leading-relaxed">
                {uiLang === "id"
                  ? "Catat hal-hal yang membantumu tetap tenang saat hari terasa berat. Rencana ini tersimpan secara pribadi di akunmu."
                  : "Keep a short, private reminder of what helps when things feel heavy. Saved privately to your account."}
              </p>

              {/* Warning signs */}
              <PlanListSection
                title={uiLang === "id" ? "Tanda awal saat aku mulai kewalahan" : "My warning signs"}
                placeholder={
                  uiLang === "id"
                    ? "Misal: sulit tidur, dada terasa sesak..."
                    : "e.g. Trouble sleeping, racing thoughts..."
                }
                items={plan.warningSigns}
                value={newWarning}
                onChange={setNewWarning}
                onAdd={() => addListItem("warningSigns", newWarning, () => setNewWarning(""))}
                onRemove={(i) => removeListItem("warningSigns", i)}
                addLabel={uiLang === "id" ? "Tambah" : "Add"}
              />

              {/* Calming actions */}
              <PlanListSection
                title={uiLang === "id" ? "Hal yang membantuku lebih tenang" : "Things that help me calm down"}
                placeholder={
                  uiLang === "id"
                    ? "Misal: minum air hangat, jalan sebentar..."
                    : "e.g. Warm shower, short walk outside..."
                }
                items={plan.calmingActions}
                value={newAction}
                onChange={setNewAction}
                onAdd={() => addListItem("calmingActions", newAction, () => setNewAction(""))}
                onRemove={(i) => removeListItem("calmingActions", i)}
                addLabel={uiLang === "id" ? "Tambah" : "Add"}
              />

              {/* Trusted Contacts */}
              <div className="flex flex-col gap-2.5 border-t border-border/50 pt-4">
                <h3 className="text-xs font-semibold text-foreground">
                  {uiLang === "id" ? "Orang tepercaya yang bisa kuhubungi" : "Trusted people I can reach out to"}
                </h3>
                {plan.trustedContacts.length > 0 && (
                  <div className="flex flex-col gap-2">
                    {plan.trustedContacts.map((contact, idx) => (
                      <div
                        key={`${contact.name}-${idx}`}
                        className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-surface-card border border-border"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-foreground truncate">
                            {contact.name}
                            {contact.relation && (
                              <span className="font-normal text-muted-foreground">
                                {" "}({contact.relation})
                              </span>
                            )}
                          </div>
                          <a
                            href={`tel:${contact.phone.replace(/[^\d+]/g, "")}`}
                            className="text-[11px] text-brand hover:underline inline-flex items-center gap-1"
                          >
                            <Phone aria-hidden="true" className="w-3 h-3" />
                            {contact.phone}
                          </a>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeContact(idx)}
                          aria-label={uiLang === "id" ? "Hapus kontak" : "Remove contact"}
                          className="min-h-9 min-w-9 flex items-center justify-center rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                        >
                          <Trash2 aria-hidden="true" className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <Input
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder={uiLang === "id" ? "Nama" : "Name"}
                    className="h-9 rounded-xl text-xs"
                  />
                  <Input
                    value={contactRelation}
                    onChange={(e) => setContactRelation(e.target.value)}
                    placeholder={uiLang === "id" ? "Hubungan" : "Relation"}
                    className="h-9 rounded-xl text-xs"
                  />
                  <Input
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    placeholder={uiLang === "id" ? "No. telepon" : "Phone"}
                    className="h-9 rounded-xl text-xs"
                  />
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={addContact}
                  className="w-fit rounded-xl h-8 px-3 text-xs gap-1"
                >
                  <Plus aria-hidden="true" className="w-3.5 h-3.5" />
                  {uiLang === "id" ? "Tambah Kontak" : "Add Contact"}
                </Button>
              </div>

              {/* Reasons to stay grounded */}
              <PlanListSection
                title={uiLang === "id" ? "Pengingat yang membuatku tetap membumi" : "Reminders that keep me grounded"}
                placeholder={
                  uiLang === "id"
                    ? "Misal: perasaan ini akan berlalu..."
                    : "e.g. This feeling will pass..."
                }
                items={plan.reasonsToStayGrounded}
                value={newReason}
                onChange={setNewReason}
                onAdd={() =>
                  addListItem("reasonsToStayGrounded", newReason, () => setNewReason(""))
                }
                onRemove={(i) => removeListItem("reasonsToStayGrounded", i)}
                addLabel={uiLang === "id" ? "Tambah" : "Add"}
              />

              <Button
                type="button"
                onClick={handleSavePlan}
                disabled={updatePreferences.isPending}
                className="w-full h-10 rounded-full bg-primary hover:bg-brand-hover text-primary-foreground text-xs font-medium gap-2 mt-1"
              >
                {updatePreferences.isPending && (
                  <Loader2 aria-hidden="true" className="w-3.5 h-3.5 animate-spin" />
                )}
                {uiLang === "id" ? "Simpan Rencana Aman" : "Save Safety Plan"}
              </Button>
            </div>
          )}

          {tab === "help" && (
            <div className="flex flex-col gap-5">
              <div className="p-3.5 rounded-2xl bg-warm-soft/60 border border-warm/30 text-xs text-foreground leading-relaxed">
                {uiLang === "id"
                  ? "MindWeave adalah ruang jurnal pribadi, bukan layanan darurat atau medis. Jika kamu sedang dalam krisis, ada tenaga terlatih yang siap mendengarkan sekarang."
                  : "MindWeave is a private journal, not emergency care. If you are in crisis, real people are ready to listen right now."}
              </div>

              <div className="flex flex-col gap-2.5">
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {uiLang === "id" ? "Indonesia" : "Indonesia"}
                </h3>
                {idHelplines.map((item) => (
                  <HelplineCard key={item.id} item={item} uiLang={uiLang} />
                ))}
              </div>

              <div className="flex flex-col gap-2.5">
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {uiLang === "id" ? "Internasional" : "International"}
                </h3>
                {globalHelplines.map((item) => (
                  <HelplineCard key={item.id} item={item} uiLang={uiLang} />
                ))}
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

function PlanListSection({
  title,
  placeholder,
  items,
  value,
  onChange,
  onAdd,
  onRemove,
  addLabel,
}: {
  title: string;
  placeholder: string;
  items: string[];
  value: string;
  onChange: (v: string) => void;
  onAdd: () => void;
  onRemove: (index: number) => void;
  addLabel: string;
}) {
  return (
    <div className="flex flex-col gap-2 border-t border-border/50 pt-4 first:border-t-0 first:pt-0">
      <h3 className="text-xs font-semibold text-foreground">{title}</h3>
      {items.length > 0 && (
        <ul className="flex flex-col gap-1.5">
          {items.map((item, idx) => (
            <li
              key={`${item}-${idx}`}
              className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-surface-card border border-border text-xs text-foreground"
            >
              <span className="leading-relaxed">{item}</span>
              <button
                type="button"
                onClick={() => onRemove(idx)}
                aria-label="Remove item"
                className="min-h-8 min-w-8 flex items-center justify-center rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors shrink-0"
              >
                <Trash2 aria-hidden="true" className="w-3.5 h-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="flex gap-2">
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              onAdd();
            }
          }}
          placeholder={placeholder}
          className="h-9 rounded-xl text-xs"
        />
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={onAdd}
          className="rounded-xl h-9 px-3 text-xs shrink-0 gap-1"
        >
          <Plus aria-hidden="true" className="w-3.5 h-3.5" />
          {addLabel}
        </Button>
      </div>
    </div>
  );
}

function HelplineCard({
  item,
  uiLang,
}: {
  item: (typeof CRISIS_HELPLINES)[number];
  uiLang: SupportLanguage;
}) {
  return (
    <div className="p-3.5 rounded-2xl bg-surface-card border border-border flex flex-col gap-2">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h4 className="text-xs font-semibold text-foreground">{item.name}</h4>
          <p className="text-[11px] text-muted-foreground mt-0.5 leading-relaxed">
            {item.description[uiLang]}
          </p>
        </div>
      </div>
      <div className="flex items-center justify-between gap-2 pt-1">
        <span className="text-[11px] text-muted-foreground">{item.hours[uiLang]}</span>
        {item.phone ? (
          <a
            href={`tel:${item.phone}`}
            className="inline-flex items-center gap-1.5 min-h-9 px-3 rounded-full bg-brand-soft text-brand text-xs font-semibold hover:bg-brand/15 transition-colors"
          >
            <Phone aria-hidden="true" className="w-3.5 h-3.5" />
            {item.phoneLabel || item.phone}
          </a>
        ) : item.url ? (
          <a
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 min-h-9 px-3 rounded-full bg-brand-soft text-brand text-xs font-semibold hover:bg-brand/15 transition-colors"
          >
            {item.urlLabel?.[uiLang] || "Open"}
            <ExternalLink aria-hidden="true" className="w-3 h-3" />
          </a>
        ) : null}
      </div>
    </div>
  );
}

export function CalmResetDrawer({
  open,
  onOpenChange,
  initialTab = "breathe",
}: CalmResetDrawerProps) {
  const { data: preferences } = usePreferences();
  const uiLang: SupportLanguage = preferences?.preferredLanguage === "id" ? "id" : "en";

  return (
    <AnimatePresence>
      {open && (
        <CalmResetDrawerBody
          initialTab={initialTab}
          initialPlan={preferences?.safetyPlan}
          uiLang={uiLang}
          onClose={() => onOpenChange(false)}
        />
      )}
    </AnimatePresence>
  );
}
