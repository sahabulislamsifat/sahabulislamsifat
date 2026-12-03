"use client";

import * as React from "react";
import { AdminFieldLabel } from "@/components/admin/admin-ui";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useLocale } from "@/components/providers/locale-provider";
import { getAdminCopy } from "@/lib/i18n/admin-copy";
import { cn } from "@/lib/utils";

interface BilingualFieldBaseProps {
  id: string;
  label: string;
  required?: boolean;
  hint?: string;
  enPlaceholder?: string;
  bnPlaceholder?: string;
}

export function BilingualInput({
  id,
  label,
  valueEn,
  valueBn,
  onChangeEn,
  onChangeBn,
  required,
  hint,
  enPlaceholder,
  bnPlaceholder = "বাংলা অনুবাদ (খালি থাকলে EN দেখাবে)",
}: BilingualFieldBaseProps & {
  valueEn: string;
  valueBn: string;
  onChangeEn: (val: string) => void;
  onChangeBn: (val: string) => void;
}) {
  const { locale } = useLocale();
  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <AdminFieldLabel htmlFor={`${id}-en`} label={label} hint={hint} />
        <span className="font-mono text-[10px] text-muted-foreground">
          {locale === "bn" ? "বাংলা ফাঁকা থাকলে ইংরেজি লেখা দেখাবে" : "EN · বাংলা (falls back to EN if blank)"}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
        <div className="space-y-1">
          <label
            htmlFor={`${id}-en`}
            className="block font-mono text-[10px] uppercase tracking-[0.08em] text-muted-foreground"
          >
            {locale === "bn" ? "ইংরেজি (EN)" : "English (EN)"}
          </label>
          <Input
            id={`${id}-en`}
            value={valueEn}
            onChange={(e) => onChangeEn(e.target.value)}
            placeholder={enPlaceholder}
            required={required}
          />
        </div>

        <div className="space-y-1">
          <label
            htmlFor={`${id}-bn`}
            className="block font-mono text-[10px] tracking-[0.04em] text-muted-foreground"
          >
            {locale === "bn" ? "বাংলা (ঐচ্ছিক)" : "বাংলা (BN · Optional)"}
          </label>
          <Input
            id={`${id}-bn`}
            value={valueBn}
            onChange={(e) => onChangeBn(e.target.value)}
            placeholder={bnPlaceholder}
            className="font-bengali"
          />
        </div>
      </div>
    </div>
  );
}

export function BilingualTextarea({
  id,
  label,
  valueEn,
  valueBn,
  onChangeEn,
  onChangeBn,
  rows = 3,
  required,
  hint,
  enPlaceholder,
  bnPlaceholder = "বাংলা বিবরণ (খালি থাকলে EN দেখাবে)",
  monoEn,
}: BilingualFieldBaseProps & {
  valueEn: string;
  valueBn: string;
  onChangeEn: (val: string) => void;
  onChangeBn: (val: string) => void;
  rows?: number;
  monoEn?: boolean;
}) {
  const { locale } = useLocale();
  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <AdminFieldLabel htmlFor={`${id}-en`} label={label} hint={hint} />
        <span className="font-mono text-[10px] text-muted-foreground">
          {locale === "bn" ? "বাংলা ফাঁকা থাকলে ইংরেজি লেখা দেখাবে" : "EN · বাংলা (falls back to EN if blank)"}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
        <div className="space-y-1">
          <label
            htmlFor={`${id}-en`}
            className="block font-mono text-[10px] uppercase tracking-[0.08em] text-muted-foreground"
          >
            {locale === "bn" ? "ইংরেজি (EN)" : "English (EN)"}
          </label>
          <Textarea
            id={`${id}-en`}
            rows={rows}
            value={valueEn}
            onChange={(e) => onChangeEn(e.target.value)}
            placeholder={enPlaceholder}
            required={required}
            className={cn(monoEn && "font-mono text-xs leading-relaxed")}
          />
        </div>

        <div className="space-y-1">
          <label
            htmlFor={`${id}-bn`}
            className="block font-mono text-[10px] tracking-[0.04em] text-muted-foreground"
          >
            {locale === "bn" ? "বাংলা (ঐচ্ছিক)" : "বাংলা (BN · Optional)"}
          </label>
          <Textarea
            id={`${id}-bn`}
            rows={rows}
            value={valueBn}
            onChange={(e) => onChangeBn(e.target.value)}
            placeholder={bnPlaceholder}
            className="font-bengali leading-relaxed"
          />
        </div>
      </div>
    </div>
  );
}

export function BilingualListInput({
  id,
  label,
  valueEn,
  valueBn,
  onChangeEn,
  onChangeBn,
  rows = 3,
  hint = "One item per line",
  enPlaceholder = "One entry per line",
  bnPlaceholder = "প্রতি লাইনে একটি বাংলা পয়েন্ট (খালি থাকলে EN দেখাবে)",
}: BilingualFieldBaseProps & {
  valueEn: string;
  valueBn: string;
  onChangeEn: (val: string) => void;
  onChangeBn: (val: string) => void;
  rows?: number;
}) {
  const { locale } = useLocale();
  return (
    <BilingualTextarea
      id={id}
      label={label}
      valueEn={valueEn}
      valueBn={valueBn}
      onChangeEn={onChangeEn}
      onChangeBn={onChangeBn}
      rows={rows}
      hint={getAdminCopy(hint, locale)}
      enPlaceholder={enPlaceholder}
      bnPlaceholder={bnPlaceholder}
    />
  );
}
