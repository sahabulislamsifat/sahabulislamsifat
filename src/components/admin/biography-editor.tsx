"use client";

import * as React from "react";
import {
  ArrowDown,
  ArrowUp,
  Loader2,
  Plus,
  RotateCcw,
  Save,
  Trash2,
} from "lucide-react";
import {
  AdminFieldLabel,
  AdminFrostedCard,
  AdminNestedWell,
} from "@/components/admin/admin-ui";
import { useAdminWorkspace } from "@/components/admin/admin-workspace-context";
import { useLocale } from "@/components/providers/locale-provider";
import {
  BilingualInput,
  BilingualListInput,
  BilingualTextarea,
} from "@/components/admin/bilingual-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { adminFetch } from "@/lib/admin-fetch";
import { getAdminCopy } from "@/lib/i18n/admin-copy";
import type { SiteConfigPayload } from "@/lib/validations";

type BiographyConfig = SiteConfigPayload["biography"];

interface SiteConfigSectionResponse {
  draftRevision?: number;
  liveRevision?: number;
  hasUnpublished?: boolean;
  publishedAt?: string;
  draftPayload?: SiteConfigPayload;
}

export function BiographyEditorCard({
  initialBiography,
  defaultTab = "education",
}: {
  initialBiography: BiographyConfig;
  defaultTab?: "education" | "community" | "roots";
}) {
  const { applyRevisionUpdate, notify } = useAdminWorkspace();
  const { locale } = useLocale();
  const [savedSnapshot, setSavedSnapshot] = React.useState(() =>
    JSON.stringify(initialBiography)
  );
  const [value, setValue] = React.useState<BiographyConfig>(initialBiography);
  const [saving, setSaving] = React.useState(false);
  const [reverting, setReverting] = React.useState(false);
  const [confirmRevert, setConfirmRevert] = React.useState(false);

  const isDirty = React.useMemo(
    () => JSON.stringify(value) !== savedSnapshot,
    [savedSnapshot, value]
  );

  async function saveBiography() {
    if (saving) return;
    setSaving(true);
    try {
      const result = await adminFetch<SiteConfigSectionResponse>(
        "/api/admin/site-config",
        {
          method: "PATCH",
          body: { biography: value },
        }
      );
      if (!result.ok || !result.data.draftPayload) {
        notify(
          "error",
          result.ok ? "Failed to save biography draft." : result.error
        );
        return;
      }

      const data = result.data;
      const nextBio = data.draftPayload!.biography;
      setValue(nextBio);
      setSavedSnapshot(JSON.stringify(nextBio));
      applyRevisionUpdate({
        draftRevision: data.draftRevision,
        liveRevision: data.liveRevision,
        hasUnpublished: data.hasUnpublished,
        publishedAt: data.publishedAt,
      });
      notify(
        "success",
        data.hasUnpublished
          ? `Saved Biography & Education to draft r${data.draftRevision ?? ""}.`
          : "Biography matches live snapshot — workspace auto-synced."
      );
    } catch {
      notify("error", "Unexpected error while saving biography.");
    } finally {
      setSaving(false);
    }
  }

  async function revertToLive() {
    if (reverting) return;
    setReverting(true);
    try {
      const result = await adminFetch<SiteConfigSectionResponse>(
        "/api/admin/site-config/discard",
        {
          method: "POST",
          body: { section: "biography" },
        }
      );
      if (!result.ok || !result.data.draftPayload) {
        notify(
          "error",
          result.ok ? "Unable to revert biography." : result.error
        );
        return;
      }

      const data = result.data;
      const nextBio = data.draftPayload!.biography;
      setValue(nextBio);
      setSavedSnapshot(JSON.stringify(nextBio));
      setConfirmRevert(false);
      applyRevisionUpdate({
        draftRevision: data.draftRevision,
        liveRevision: data.liveRevision,
        hasUnpublished: data.hasUnpublished,
        publishedAt: data.publishedAt,
      });
      notify("success", "Reverted Biography & Education to live snapshot.");
    } catch {
      notify("error", "Unexpected error reverting biography.");
    } finally {
      setReverting(false);
    }
  }

  function moveEducation(idx: number, delta: -1 | 1) {
    const nextIdx = idx + delta;
    if (nextIdx < 0 || nextIdx >= value.education.length) return;
    setValue((prev) => {
      const next = [...prev.education];
      const [moved] = next.splice(idx, 1);
      if (!moved) return prev;
      next.splice(nextIdx, 0, moved);
      return {
        ...prev,
        education: next.map((item, i) => ({ ...item, sortOrder: i + 1 })),
      };
    });
  }

  function updateEdu(
    id: string,
    patch: Partial<BiographyConfig["education"][number]>
  ) {
    setValue((prev) => ({
      ...prev,
      education: prev.education.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      ),
    }));
  }

  function updateCommunity(
    id: string,
    patch: Partial<BiographyConfig["community"][number]>
  ) {
    setValue((prev) => ({
      ...prev,
      community: prev.community.map((c) =>
        c.id === id ? { ...c, ...patch } : c
      ),
    }));
  }

  return (
    <AdminFrostedCard className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-4">
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-foreground">
            Structured Biography, Education &amp; Background (EN + বাংলা)
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Manage Academic History (Dhaka Central University first), Teaching,
            BADHON community leadership, and bilingual background details.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {confirmRevert ? (
            <div className="flex items-center gap-1.5 rounded-sm border border-destructive/40 bg-destructive/10 px-2.5 py-1">
              <span className="text-[11px] font-medium text-destructive">
                Revert biography to Live?
              </span>
              <Button
                type="button"
                size="xs"
                variant="destructive"
                disabled={reverting}
                onClick={() => void revertToLive()}
              >
                {reverting ? (
                  <>
                    <Loader2 className="size-3 animate-spin" />
                    <span>Reverting...</span>
                  </>
                ) : (
                  "Confirm"
                )}
              </Button>
              <Button
                type="button"
                size="xs"
                variant="ghost"
                disabled={reverting}
                onClick={() => setConfirmRevert(false)}
              >
                Cancel
              </Button>
            </div>
          ) : (
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={reverting || saving}
              onClick={() => setConfirmRevert(true)}
            >
              <RotateCcw className="size-3.5" />
              <span>Revert to Live</span>
            </Button>
          )}

          <Button
            type="button"
            size="sm"
            disabled={!isDirty || saving}
            onClick={() => void saveBiography()}
          >
            {saving ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Save className="size-3.5" />
            )}
            <span>{saving ? "Saving..." : "Save Biography"}</span>
          </Button>
        </div>
      </div>

      <Tabs defaultValue={defaultTab}>
        <TabsList>
          <TabsTrigger value="education">Education &amp; Teaching</TabsTrigger>
          <TabsTrigger value="community">Community (BADHON)</TabsTrigger>
          <TabsTrigger value="roots">Roots, Languages &amp; Soft Skills</TabsTrigger>
        </TabsList>

        <TabsContent value="education" className="mt-4 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
              Academic Credentials ({value.education.length})
            </div>
            <Button
              type="button"
              size="xs"
              variant="outline"
              onClick={() =>
                setValue((prev) => ({
                  ...prev,
                  education: [
                    ...prev.education,
                    {
                      id: `edu-${Date.now()}`,
                      degree: "Degree / Program",
                      degreeBn: null,
                      field: "Field of Study",
                      fieldBn: null,
                      institution: "Institution Name",
                      institutionBn: null,
                      institutionUrl: null,
                      period: "2025",
                      periodBn: null,
                      result: "Ongoing",
                      resultBn: null,
                      status: "Candidate",
                      statusBn: null,
                      sortOrder: prev.education.length + 1,
                    },
                  ],
                }))
              }
            >
              <Plus className="size-3" />
              <span>Add Education</span>
            </Button>
          </div>

          <div className="space-y-3">
            {value.education.map((edu, idx) => (
              <AdminNestedWell key={edu.id} className="space-y-3.5 p-4">
                <div className="flex items-center justify-between gap-2 border-b border-line pb-2.5">
                  <span className="font-mono text-[11px] text-primary-text">
                    0{idx + 1} · {edu.institution}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => moveEducation(idx, -1)}
                      aria-label={`Move ${edu.institution} up`}
                      className="rounded-xs p-1 text-muted-foreground hover:text-foreground"
                    >
                      <ArrowUp className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveEducation(idx, 1)}
                      aria-label={`Move ${edu.institution} down`}
                      className="rounded-xs p-1 text-muted-foreground hover:text-foreground"
                    >
                      <ArrowDown className="size-3.5" />
                    </button>
                    {value.education.length > 1 ? (
                      <button
                        type="button"
                        onClick={() =>
                          setValue((prev) => ({
                            ...prev,
                            education: prev.education.filter((e) => e.id !== edu.id),
                          }))
                        }
                        aria-label={`Remove ${edu.institution}`}
                        className="rounded-xs p-1 text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    ) : null}
                  </div>
                </div>

                <BilingualInput
                  id={`edu-deg-${edu.id}`}
                  label="Degree / Certificate"
                  valueEn={edu.degree}
                  valueBn={edu.degreeBn ?? ""}
                  onChangeEn={(v) => updateEdu(edu.id, { degree: v })}
                  onChangeBn={(v) =>
                    updateEdu(edu.id, { degreeBn: v.trim() || null })
                  }
                />

                <BilingualInput
                  id={`edu-inst-${edu.id}`}
                  label="Institution"
                  valueEn={edu.institution}
                  valueBn={edu.institutionBn ?? ""}
                  onChangeEn={(v) => updateEdu(edu.id, { institution: v })}
                  onChangeBn={(v) =>
                    updateEdu(edu.id, { institutionBn: v.trim() || null })
                  }
                />

                <BilingualInput
                  id={`edu-field-${edu.id}`}
                  label="Field / Major"
                  valueEn={edu.field}
                  valueBn={edu.fieldBn ?? ""}
                  onChangeEn={(v) => updateEdu(edu.id, { field: v })}
                  onChangeBn={(v) =>
                    updateEdu(edu.id, { fieldBn: v.trim() || null })
                  }
                />

                <BilingualInput
                  id={`edu-period-${edu.id}`}
                  label="Period / Year"
                  valueEn={edu.period}
                  valueBn={edu.periodBn ?? ""}
                  onChangeEn={(v) => updateEdu(edu.id, { period: v })}
                  onChangeBn={(v) =>
                    updateEdu(edu.id, { periodBn: v.trim() || null })
                  }
                />

                <BilingualInput
                  id={`edu-result-${edu.id}`}
                  label="Result / Campus Note"
                  valueEn={edu.result}
                  valueBn={edu.resultBn ?? ""}
                  onChangeEn={(v) => updateEdu(edu.id, { result: v })}
                  onChangeBn={(v) =>
                    updateEdu(edu.id, { resultBn: v.trim() || null })
                  }
                />

                <BilingualInput
                  id={`edu-status-${edu.id}`}
                  label="Status"
                  valueEn={edu.status}
                  valueBn={edu.statusBn ?? ""}
                  onChangeEn={(v) => updateEdu(edu.id, { status: v })}
                  onChangeBn={(v) =>
                    updateEdu(edu.id, { statusBn: v.trim() || null })
                  }
                />

                <div>
                  <AdminFieldLabel label="Institution URL (optional)" />
                  <Input
                    value={edu.institutionUrl ?? ""}
                    placeholder="https://dcu.ac.bd"
                    onChange={(e) =>
                      updateEdu(edu.id, {
                        institutionUrl: e.target.value.trim() || null,
                      })
                    }
                    className="font-mono text-xs"
                  />
                </div>
              </AdminNestedWell>
            ))}
          </div>

          <AdminNestedWell className="space-y-3.5 p-4">
            <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
              {getAdminCopy("Teaching & Instruction Experience", locale)}
            </div>

            <BilingualInput
              id="bio-teach-role"
              label="Teaching Role"
              valueEn={value.teaching.role}
              valueBn={value.teaching.roleBn ?? ""}
              onChangeEn={(v) =>
                setValue((prev) => ({
                  ...prev,
                  teaching: { ...prev.teaching, role: v },
                }))
              }
              onChangeBn={(v) =>
                setValue((prev) => ({
                  ...prev,
                  teaching: { ...prev.teaching, roleBn: v.trim() || null },
                }))
              }
            />

            <BilingualInput
              id="bio-teach-period"
              label="Period"
              valueEn={value.teaching.period}
              valueBn={value.teaching.periodBn ?? ""}
              onChangeEn={(v) =>
                setValue((prev) => ({
                  ...prev,
                  teaching: { ...prev.teaching, period: v },
                }))
              }
              onChangeBn={(v) =>
                setValue((prev) => ({
                  ...prev,
                  teaching: { ...prev.teaching, periodBn: v.trim() || null },
                }))
              }
            />

            <BilingualTextarea
              id="bio-teach-summary"
              label="Teaching Summary"
              rows={2}
              valueEn={value.teaching.summary}
              valueBn={value.teaching.summaryBn ?? ""}
              onChangeEn={(v) =>
                setValue((prev) => ({
                  ...prev,
                  teaching: { ...prev.teaching, summary: v },
                }))
              }
              onChangeBn={(v) =>
                setValue((prev) => ({
                  ...prev,
                  teaching: { ...prev.teaching, summaryBn: v.trim() || null },
                }))
              }
            />
          </AdminNestedWell>
        </TabsContent>

        <TabsContent value="community" className="mt-4 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
              Volunteering &amp; Campus Organizations ({value.community.length})
            </div>
            <Button
              type="button"
              size="xs"
              variant="outline"
              onClick={() =>
                setValue((prev) => ({
                  ...prev,
                  community: [
                    ...prev.community,
                    {
                      id: `comm-${Date.now()}`,
                      organization: "Organization Name",
                      organizationBn: null,
                      role: "Volunteer / Member",
                      roleBn: null,
                      context: "Dhaka Central University",
                      contextBn: null,
                      period: "Active",
                      periodBn: null,
                      summary: "Community coordination and outreach.",
                      summaryBn: null,
                    },
                  ],
                }))
              }
            >
              <Plus className="size-3" />
              <span>Add Entry</span>
            </Button>
          </div>

          {value.community.map((entry) => (
            <AdminNestedWell key={entry.id} className="space-y-3.5 p-4">
              <div className="flex items-center justify-between gap-2 border-b border-line pb-2">
                <span className="text-xs font-semibold text-foreground">
                  {entry.organization}
                </span>
                {value.community.length > 1 ? (
                  <button
                    type="button"
                    onClick={() =>
                      setValue((prev) => ({
                        ...prev,
                        community: prev.community.filter((c) => c.id !== entry.id),
                      }))
                    }
                    aria-label={`Remove ${entry.organization}`}
                    className="rounded-xs p-1 text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                ) : null}
              </div>

              <BilingualInput
                id={`comm-org-${entry.id}`}
                label="Organization"
                valueEn={entry.organization}
                valueBn={entry.organizationBn ?? ""}
                onChangeEn={(v) => updateCommunity(entry.id, { organization: v })}
                onChangeBn={(v) =>
                  updateCommunity(entry.id, {
                    organizationBn: v.trim() || null,
                  })
                }
              />

              <BilingualInput
                id={`comm-role-${entry.id}`}
                label="Role"
                valueEn={entry.role}
                valueBn={entry.roleBn ?? ""}
                onChangeEn={(v) => updateCommunity(entry.id, { role: v })}
                onChangeBn={(v) =>
                  updateCommunity(entry.id, { roleBn: v.trim() || null })
                }
              />

              <BilingualInput
                id={`comm-ctx-${entry.id}`}
                label="Campus / Context"
                valueEn={entry.context}
                valueBn={entry.contextBn ?? ""}
                onChangeEn={(v) => updateCommunity(entry.id, { context: v })}
                onChangeBn={(v) =>
                  updateCommunity(entry.id, { contextBn: v.trim() || null })
                }
              />

              <BilingualInput
                id={`comm-period-${entry.id}`}
                label="Period"
                valueEn={entry.period}
                valueBn={entry.periodBn ?? ""}
                onChangeEn={(v) => updateCommunity(entry.id, { period: v })}
                onChangeBn={(v) =>
                  updateCommunity(entry.id, { periodBn: v.trim() || null })
                }
              />

              <BilingualTextarea
                id={`comm-sum-${entry.id}`}
                label="Summary"
                rows={2}
                valueEn={entry.summary}
                valueBn={entry.summaryBn ?? ""}
                onChangeEn={(v) => updateCommunity(entry.id, { summary: v })}
                onChangeBn={(v) =>
                  updateCommunity(entry.id, { summaryBn: v.trim() || null })
                }
              />
            </AdminNestedWell>
          ))}
        </TabsContent>

        <TabsContent value="roots" className="mt-4 space-y-4">
          <BilingualInput
            id="roots-hometown"
            label="Hometown (City / Region only)"
            valueEn={value.roots.hometown}
            valueBn={value.roots.hometownBn ?? ""}
            onChangeEn={(v) =>
              setValue((prev) => ({
                ...prev,
                roots: { ...prev.roots, hometown: v },
              }))
            }
            onChangeBn={(v) =>
              setValue((prev) => ({
                ...prev,
                roots: { ...prev.roots, hometownBn: v.trim() || null },
              }))
            }
          />

          <BilingualInput
            id="roots-base"
            label="Current Base"
            valueEn={value.roots.currentBase}
            valueBn={value.roots.currentBaseBn ?? ""}
            onChangeEn={(v) =>
              setValue((prev) => ({
                ...prev,
                roots: { ...prev.roots, currentBase: v },
              }))
            }
            onChangeBn={(v) =>
              setValue((prev) => ({
                ...prev,
                roots: { ...prev.roots, currentBaseBn: v.trim() || null },
              }))
            }
          />

          <BilingualInput
            id="roots-nat"
            label="Nationality"
            valueEn={value.roots.nationality}
            valueBn={value.roots.nationalityBn ?? ""}
            onChangeEn={(v) =>
              setValue((prev) => ({
                ...prev,
                roots: { ...prev.roots, nationality: v },
              }))
            }
            onChangeBn={(v) =>
              setValue((prev) => ({
                ...prev,
                roots: { ...prev.roots, nationalityBn: v.trim() || null },
              }))
            }
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <AdminFieldLabel
                label="Languages (English)"
                hint="Name: Level per line"
              />
              <Textarea
                rows={3}
                className="font-mono text-xs"
                value={value.roots.languages
                  .map((l) => `${l.name}: ${l.level}`)
                  .join("\n")}
                onChange={(e) => {
                  const parsed = e.target.value
                    .split("\n")
                    .map((line) => line.trim())
                    .filter(Boolean)
                    .map((line, i) => {
                      const [name, level] = line.split(":");
                      const prevLang = value.roots.languages[i];
                      return {
                        name: (name ?? "").trim() || "Language",
                        nameBn: prevLang?.nameBn ?? null,
                        level: (level ?? "").trim() || "Proficient",
                        levelBn: prevLang?.levelBn ?? null,
                      };
                    });
                  if (parsed.length > 0) {
                    setValue((prev) => ({
                      ...prev,
                      roots: { ...prev.roots, languages: parsed },
                    }));
                  }
                }}
              />
            </div>

            <div>
              <AdminFieldLabel
                label="Languages (বাংলা, optional)"
                hint="নাম: দক্ষতা প্রতি লাইনে"
              />
              <Textarea
                rows={3}
                className="font-bengali text-xs"
                value={value.roots.languages
                  .map((l) => `${l.nameBn ?? l.name}: ${l.levelBn ?? l.level}`)
                  .join("\n")}
                onChange={(e) => {
                  const lines = e.target.value
                    .split("\n")
                    .map((line) => line.trim());
                  setValue((prev) => ({
                    ...prev,
                    roots: {
                      ...prev.roots,
                      languages: prev.roots.languages.map((lang, i) => {
                        const raw = lines[i] ?? "";
                        const [nameBn, levelBn] = raw.split(":");
                        return {
                          ...lang,
                          nameBn: nameBn?.trim() || null,
                          levelBn: levelBn?.trim() || null,
                        };
                      }),
                    },
                  }));
                }}
              />
            </div>
          </div>

          <BilingualListInput
            id="roots-interests"
            label="Interests"
            rows={3}
            valueEn={value.roots.interests.join("\n")}
            valueBn={(value.roots.interestsBn ?? []).join("\n")}
            onChangeEn={(v) => {
              const items = v
                .split("\n")
                .map((s) => s.trim())
                .filter(Boolean);
              setValue((prev) => ({
                ...prev,
                roots: {
                  ...prev.roots,
                  interests: items.length > 0 ? items : [v],
                },
              }));
            }}
            onChangeBn={(v) => {
              const items = v
                .split("\n")
                .map((s) => s.trim())
                .filter(Boolean);
              setValue((prev) => ({
                ...prev,
                roots: {
                  ...prev.roots,
                  interestsBn: items,
                },
              }));
            }}
          />

          <BilingualListInput
            id="roots-soft"
            label="Core Soft Skills"
            rows={3}
            valueEn={value.roots.softSkills.join("\n")}
            valueBn={(value.roots.softSkillsBn ?? []).join("\n")}
            onChangeEn={(v) => {
              const items = v
                .split("\n")
                .map((s) => s.trim())
                .filter(Boolean);
              setValue((prev) => ({
                ...prev,
                roots: {
                  ...prev.roots,
                  softSkills: items.length > 0 ? items : [v],
                },
              }));
            }}
            onChangeBn={(v) => {
              const items = v
                .split("\n")
                .map((s) => s.trim())
                .filter(Boolean);
              setValue((prev) => ({
                ...prev,
                roots: {
                  ...prev.roots,
                  softSkillsBn: items,
                },
              }));
            }}
          />

          <p className="font-mono text-[11px] text-muted-foreground">
            Privacy guardrail: never enter phone/WhatsApp numbers, house/street
            addresses, date of birth, or third-party referee details.
          </p>
        </TabsContent>
      </Tabs>
    </AdminFrostedCard>
  );
}
