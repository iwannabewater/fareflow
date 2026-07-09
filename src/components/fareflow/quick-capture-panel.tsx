"use client";

import { Keyboard, SendHorizontal } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  DEFAULT_BASE_CURRENCY,
  formatAppDate,
} from "@/lib/domain/defaults";
import { formatMoney } from "@/lib/domain/money";
import type {
  CreateExpenseInput,
  Trip,
} from "@/lib/domain/schema";
import {
  isValidQuickCaptureRate,
  parseQuickCaptureDraft,
} from "@/lib/expenses/quick-capture";
import type { FareFlowCopy } from "@/lib/i18n";
import { useCreateExpense } from "@/hooks/use-expenses";

export function QuickCapturePanel({
  trip,
  copy,
  todayDate,
  onSavedDate,
}: {
  trip: Trip | null;
  copy: FareFlowCopy;
  todayDate: string;
  onSavedDate: (date: string) => void;
}) {
  const createMutation = useCreateExpense(trip);
  const [draft, setDraft] = useState("");
  const [exchangeRate, setExchangeRate] = useState("1");
  const [savedMessage, setSavedMessage] = useState<string | null>(null);
  const parsed = useMemo(
    () => parseQuickCaptureDraft(draft, trip, todayDate),
    [draft, todayDate, trip],
  );
  const requiresRate = Boolean(
    trip && parsed && parsed.currency !== trip.baseCurrency,
  );
  const rateIsValid = !requiresRate || isValidQuickCaptureRate(exchangeRate);
  const canSave = Boolean(
    trip && parsed?.isReady && rateIsValid && !createMutation.isPending,
  );
  const hasDraft = draft.trim().length > 0;
  const examples = copy.home.quickCaptureExamples(
    trip?.baseCurrency ?? DEFAULT_BASE_CURRENCY,
  );

  async function saveQuickCapture() {
    if (!trip || !parsed?.amountMajor || !canSave) {
      return;
    }

    const input: CreateExpenseInput = {
      amountMajor: parsed.amountMajor,
      currency: parsed.currency,
      exchangeRate: requiresRate ? exchangeRate.trim() : "1",
      category: parsed.category,
      note: parsed.note,
      expenseDate: parsed.expenseDate,
    };
    const savedExpense = await createMutation.mutateAsync(input).catch(() => null);

    if (!savedExpense) {
      return;
    }

    setDraft("");
    setSavedMessage(
      copy.home.quickCaptureSaved(
        formatMoney(savedExpense.amount, savedExpense.currency, copy.localeCode),
      ),
    );
    onSavedDate(savedExpense.expenseDate);
  }

  if (!trip) {
    return (
      <section className="relative overflow-hidden rounded-[1.35rem] border border-ink/10 bg-[linear-gradient(180deg,rgba(255,252,244,0.98),rgba(241,237,226,0.92))] p-4 text-ink shadow-[0_18px_44px_rgba(35,42,40,0.12)]">
        <QuickCaptureTexture />
        <div className="relative z-10">
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-start gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-[0.9rem] bg-ink text-canvas shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_10px_24px_rgba(35,42,40,0.16)]">
                <Keyboard className="size-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold">{copy.home.quickCapture}</p>
                <p className="mt-0.5 text-xs text-ink-muted">
                  {copy.home.quickCaptureBadge}
                </p>
              </div>
            </div>
          </div>
          <h2 className="mt-4 text-xl font-semibold leading-7">
            {copy.home.quickCaptureEmptyTitle}
          </h2>
          <p className="mt-2 text-sm leading-6 text-ink-muted">
            {copy.home.quickCaptureEmptyDescription}
          </p>
          <div className="mt-5 rounded-[1rem] border border-dashed border-ink/14 bg-canvas/55 p-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.68)]">
            <p className="font-casual text-2xl font-semibold text-ink">
              {copy.home.quickCaptureSample}
            </p>
            <p className="mt-2 text-xs leading-5 text-ink-muted">
              {copy.home.quickCapturePlaceholder(DEFAULT_BASE_CURRENCY)}
            </p>
          </div>
        </div>
      </section>
    );
  }

  const previewAmount = parsed?.amountMinor
    ? formatMoney(parsed.amountMinor, parsed.currency, copy.localeCode)
    : copy.home.quickCaptureMissingAmount;
  const previewDate = parsed?.expenseDate
    ? formatAppDate(parsed.expenseDate, copy.localeCode)
    : copy.home.quickCaptureOutOfRange;
  const previewNote = parsed?.note || copy.home.quickCaptureNoNote;
  const previewState = requiresRate
    ? copy.home.quickCaptureNeedsRate
    : parsed?.isReady
      ? copy.home.quickCaptureReady
      : copy.home.quickCaptureMissingAmount;
  const statusMessage =
    parsed?.issues.includes("date")
      ? copy.home.quickCaptureOutOfRange
      : createMutation.isError
        ? copy.home.quickCaptureFailed
        : savedMessage;

  return (
    <section className="relative overflow-hidden rounded-[1.35rem] border border-ink/10 bg-[linear-gradient(180deg,rgba(255,252,244,0.98),rgba(241,237,226,0.92))] p-4 text-ink shadow-[0_18px_44px_rgba(35,42,40,0.12)]">
      <QuickCaptureTexture />
      <div className="relative z-10">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-[0.9rem] bg-ink text-canvas shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_10px_24px_rgba(35,42,40,0.16)]">
              <Keyboard className="size-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-semibold">
                {copy.home.quickCapture}
              </div>
              <p className="mt-1 text-xs leading-5 text-ink-muted">
                {copy.home.quickCaptureDescription}
              </p>
            </div>
          </div>
          <span className="shrink-0 rounded-full border border-mint-900/10 bg-mint-50 px-2.5 py-1 text-xs font-semibold text-mint-900 shadow-[0_1px_3px_rgba(35,42,40,0.08)]">
            {copy.home.quickCaptureBadge}
          </span>
        </div>

        <div className="mt-4 overflow-hidden rounded-[1.1rem] border border-ink/10 bg-canvas/72 shadow-[inset_0_1px_0_rgba(255,255,255,0.72),0_9px_22px_rgba(35,42,40,0.08)]">
          <div className="grid gap-3 p-3">
            <Textarea
              value={draft}
              onChange={(event) => {
                setDraft(event.target.value);
                setSavedMessage(null);
                createMutation.reset();
              }}
              aria-label={copy.home.quickCapture}
              placeholder={copy.home.quickCapturePlaceholder(trip.baseCurrency)}
              className="min-h-[5.25rem] resize-none rounded-none border-0 bg-transparent px-0 py-0 text-[0.95rem] leading-7 text-ink shadow-none placeholder:text-ink-muted/70 focus-visible:ring-0"
            />
            <div className="flex flex-wrap gap-2">
              {examples.map((example) => (
                <button
                  key={example}
                  type="button"
                  className="rounded-[0.7rem] border border-ink/8 bg-canvas-strong/85 px-2.5 py-1 text-xs text-ink-muted shadow-[0_1px_2px_rgba(35,42,40,0.05)] transition-colors hover:border-passport-900/18 hover:bg-passport-50 hover:text-passport-900 active:scale-95"
                  onClick={() => {
                    setDraft(example);
                    setSavedMessage(null);
                    createMutation.reset();
                  }}
                >
                  {example}
                </button>
              ))}
            </div>
          </div>
        </div>

        {hasDraft ? (
          <div className="mt-3 overflow-hidden rounded-[1rem] border border-ink/10 bg-ink text-canvas shadow-[0_12px_28px_rgba(35,42,40,0.16)]">
            <div className="flex items-center justify-between gap-3 border-b border-canvas/10 px-3 py-2">
              <p className="text-xs font-medium text-canvas/62">
                {copy.home.quickCapturePreview}
              </p>
              <span
                className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                  parsed?.isReady && !requiresRate
                    ? "bg-mint-100 text-mint-900"
                    : "bg-canvas/12 text-canvas/74"
                }`}
              >
                {previewState}
              </span>
            </div>
            <div className="grid gap-2 px-3 py-3">
              <div className="flex min-w-0 items-baseline justify-between gap-3">
                <span className="truncate text-sm text-canvas/70">
                  {copy.categories[parsed?.category ?? "other"]}
                  {previewNote !== copy.home.quickCaptureNoNote
                    ? ` · ${previewNote}`
                    : ""}
                </span>
                <span className="shrink-0 text-xl font-semibold tabular-nums">
                  {previewAmount}
                </span>
              </div>
              <div className="flex min-w-0 items-center justify-between gap-3 text-xs text-canvas/52">
                <span className="truncate">{previewDate}</span>
                <span className="truncate">
                  {parsed?.currency ?? trip.baseCurrency}
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-3 rounded-[1rem] border border-dashed border-ink/14 bg-canvas/48 px-3 py-3 text-xs leading-5 text-ink-muted shadow-[inset_0_1px_0_rgba(255,255,255,0.6)]">
            {copy.home.quickCaptureIdle}
          </div>
        )}

        {requiresRate ? (
          <label className="mt-3 grid gap-1.5 text-xs font-medium text-ink-muted">
            <span>{copy.home.quickCaptureRate}</span>
            <Input
              value={exchangeRate}
              onChange={(event) => setExchangeRate(event.target.value)}
              inputMode="decimal"
              aria-label={copy.home.quickCaptureRate}
              className="h-10 rounded-[0.85rem] border-ink/12 bg-white text-sm text-ink focus-visible:ring-passport-100"
            />
            <span className="text-ink-muted/80">
              {copy.home.quickCaptureRateHelper(
                parsed?.currency ?? trip.baseCurrency,
                trip.baseCurrency,
              )}
            </span>
          </label>
        ) : null}

        <Button
          type="button"
          className="mt-4 h-11 w-full rounded-[0.95rem] bg-ink text-canvas shadow-[0_13px_26px_rgba(35,42,40,0.2)] hover:bg-ink/95 active:scale-[0.98] disabled:bg-ink/35 disabled:opacity-100"
          disabled={!canSave}
          onClick={() => void saveQuickCapture()}
        >
          <SendHorizontal className="size-4" aria-hidden="true" />
          {createMutation.isPending
            ? copy.common.saving
            : copy.home.quickCaptureSave}
        </Button>

        {statusMessage ? (
          <p
            className={`mt-3 text-xs leading-5 ${
              createMutation.isError || parsed?.issues.includes("date")
                ? "text-destructive"
                : "text-mint-900"
            }`}
            role={
              createMutation.isError || parsed?.issues.includes("date")
                ? "alert"
                : "status"
            }
          >
            {statusMessage}
          </p>
        ) : null}
      </div>
    </section>
  );
}

function QuickCaptureTexture() {
  return (
    <div className="pointer-events-none absolute inset-0 text-ink" aria-hidden="true">
      <div className="absolute inset-x-4 top-0 h-px bg-ink/8" />
      <div className="absolute inset-x-4 bottom-0 h-px bg-ink/8" />
      <div className="absolute bottom-5 left-4 top-5 border-l border-dashed border-ink/12" />
      <div className="absolute bottom-5 right-4 top-5 border-r border-dashed border-ink/8" />
      <div className="absolute left-0 top-20 h-9 w-1 rounded-r-full bg-ink/38" />
      <div className="absolute right-0 top-28 h-9 w-1 rounded-l-full bg-mint-900/18" />
      <div className="absolute inset-x-5 top-[5.35rem] border-t border-dashed border-ink/8" />
      <div className="absolute inset-x-5 bottom-14 h-px bg-[repeating-linear-gradient(90deg,rgba(35,42,40,0.14)_0_7px,transparent_7px_12px)]" />
    </div>
  );
}
