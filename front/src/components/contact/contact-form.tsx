"use client";

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";
import type { ZodError } from "zod";
import { LuLoaderCircle } from "react-icons/lu";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/features/i18n/hooks/use-i18n";
import { buildLocalizedPathname } from "@/features/i18n/lib/pathname-locale";
import { getContactApiUrl } from "@/lib/contact-api-url";
import {
  createSubmitLock,
  postContact,
  runExclusive,
  type ContactApiIssue,
} from "@/lib/contact-submit";
import {
  contactSubmissionBodySchema,
  type ContactFormPayload,
} from "@/lib/contact-schema";

type ContactFormValues = Record<keyof ContactFormPayload, string>;
type FieldErrorKey = keyof ContactFormValues;

type ServiceCheckState =
  | { phase: "ready" }
  | { phase: "blocked"; message: string; reason?: string };

const emptyValues: ContactFormValues = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  company: "",
  title: "",
  message: "",
};

function issuesToFieldErrors(
  issues: ContactApiIssue[],
): Partial<Record<FieldErrorKey, string>> {
  const out: Partial<Record<FieldErrorKey, string>> = {};
  const keys = new Set<string>(Object.keys(emptyValues));

  for (const issue of issues) {
    const key = issue.path[0];
    if (!key || !keys.has(key)) {
      continue;
    }
    const fieldKey = key as FieldErrorKey;
    if (!out[fieldKey]) {
      out[fieldKey] = issue.message;
    }
  }

  return out;
}

function zodIssuesToFieldErrors(
  error: ZodError,
): Partial<Record<FieldErrorKey, string>> {
  const apiIssues: ContactApiIssue[] = error.issues.map((issue) => ({
    path: issue.path.map(String),
    message: issue.message,
  }));
  return issuesToFieldErrors(apiIssues);
}

type ContactFormProps = {
  className?: string;
};

export function ContactForm({ className }: ContactFormProps) {
  const { t, locale } = useI18n();
  const baseId = useId();
  const legalsHref = buildLocalizedPathname("/legals", locale);

  const fieldConfig = useMemo(
    () =>
      [
        {
          key: "firstName" as const,
          label: t.contact.form.fields.firstName,
          type: "text" as const,
          autoComplete: "given-name",
          required: true,
        },
        {
          key: "lastName" as const,
          label: t.contact.form.fields.lastName,
          type: "text" as const,
          autoComplete: "family-name",
          required: true,
        },
        {
          key: "email" as const,
          label: t.contact.form.fields.email,
          type: "email" as const,
          autoComplete: "email",
          required: true,
        },
        {
          key: "phone" as const,
          label: t.contact.form.fields.phone,
          type: "tel" as const,
          autoComplete: "tel",
          required: true,
        },
        {
          key: "company" as const,
          label: t.contact.form.fields.company,
          type: "text" as const,
          autoComplete: "organization",
          required: false,
        },
        {
          key: "title" as const,
          label: t.contact.form.fields.title,
          type: "text" as const,
          autoComplete: "organization-title",
          required: true,
        },
        {
          key: "message" as const,
          label: t.contact.form.fields.message,
          type: "textarea" as const,
          autoComplete: "off",
          required: true,
        },
      ] as const,
    [t],
  );
  const [serviceCheck, setServiceCheck] = useState<ServiceCheckState>({
    phase: "ready",
  });
  const [values, setValues] = useState<ContactFormValues>(emptyValues);
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<FieldErrorKey, string>>
  >({});
  const [formError, setFormError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submitLock = useRef(createSubmitLock());

  useEffect(() => {
    let cancelled = false;

    const run = async () => {
      try {
        const res = await fetch(getContactApiUrl("/api/contact"));
        const data = (await res.json()) as {
          canSubmit?: boolean;
          message?: string;
          reason?: string;
          creditsRemaining?: number | null;
        };
        if (cancelled) {
          return;
        }
        if (res.status === 429) {
          setServiceCheck({
            phase: "blocked",
            message: data.message ?? t.contact.form.errors.rateLimitHealthcheck,
            reason: "RATE_LIMITED",
          });
          return;
        }
        if (data.canSubmit) {
          setServiceCheck({ phase: "ready" });
        } else {
          setServiceCheck({
            phase: "blocked",
            message: data.message ?? t.contact.form.errors.unavailableGeneric,
            reason: data.reason,
          });
        }
      } catch {
        if (!cancelled) {
          setServiceCheck({
            phase: "blocked",
            message: t.contact.form.errors.unavailableGeneric,
            reason: "NETWORK",
          });
        }
      }
    };

    void run();
    return () => {
      cancelled = true;
    };
  }, [t]);

  const setField = (key: keyof ContactFormValues, value: string) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    setFieldErrors((prev) => {
      if (!prev[key]) {
        return prev;
      }
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    setSuccessMessage(null);
    setFieldErrors({});

    const formData = new FormData(event.currentTarget);
    const website = String(formData.get("hp_field") ?? "");
    const submissionBody = {
      ...values,
      website,
      locale,
    };
    const parsedLocal = contactSubmissionBodySchema.safeParse(submissionBody);
    if (!parsedLocal.success) {
      setFieldErrors(zodIssuesToFieldErrors(parsedLocal.error));
      return;
    }

    if (serviceCheck.phase !== "ready") {
      return;
    }

    const outcome = await runExclusive(submitLock.current, async () => {
      setIsSubmitting(true);
      try {
        return await postContact(parsedLocal.data);
      } finally {
        setIsSubmitting(false);
      }
    });

    if (!outcome) {
      return;
    }

    if (outcome.type === "validation") {
      setFieldErrors(issuesToFieldErrors(outcome.issues));
      return;
    }

    if (outcome.type === "unavailable") {
      setServiceCheck({
        phase: "blocked",
        message: outcome.message ?? t.contact.form.errors.unavailableGeneric,
        reason: outcome.reason,
      });
      return;
    }

    if (outcome.type === "invalid") {
      setFormError(t.contact.form.errors.invalidServerResponse);
      return;
    }

    if (outcome.type === "network") {
      setFormError(t.contact.form.errors.network);
      return;
    }

    if (outcome.type === "failure") {
      setFormError(outcome.message ?? t.contact.form.errors.genericSubmit);
      return;
    }

    setValues(emptyValues);
    setSuccessMessage(t.contact.form.success);
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  };

  const inputClassName =
    "w-full rounded-md border border-border bg-white px-3 py-2 text-base text-black shadow-sm transition-[box-shadow,colors] duration-200 placeholder:text-black/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:bg-dark-500 dark:text-white dark:border-border-dark dark:placeholder:text-white/40 dark:focus-visible:ring-offset-black disabled:cursor-not-allowed disabled:opacity-60";

  const fieldsLocked = serviceCheck.phase === "blocked" || isSubmitting;

  const submissionDraft = useMemo(
    () => ({
      ...values,
      website: "",
      locale,
    }),
    [values, locale],
  );

  const isFormComplete = useMemo(() => {
    if (serviceCheck.phase !== "ready") {
      return false;
    }
    return contactSubmissionBodySchema.safeParse(submissionDraft).success;
  }, [serviceCheck.phase, submissionDraft]);

  const submitDisabled = fieldsLocked || !isFormComplete;

  const submitBlockedHint =
    serviceCheck.phase === "ready" && !isSubmitting && !isFormComplete;

  const blockedBannerClass =
    serviceCheck.phase === "blocked" && serviceCheck.reason === "QUOTA"
      ? "border-amber-600/50 bg-amber-500/10 text-amber-950 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-100"
      : "border-red-500/50 bg-red-500/10 text-red-800 dark:text-red-200";

  return (
    <div className={className}>
      {serviceCheck.phase === "blocked" ? (
        <p
          className={`mb-6 rounded-md border px-4 py-3 text-sm ${blockedBannerClass}`}
          role="alert"
        >
          {serviceCheck.message}
        </p>
      ) : null}

      {successMessage ? (
        <p
          className="mb-6 rounded-md border border-main/40 bg-main/10 px-4 py-3 text-sm text-black dark:text-white"
          role="status"
          aria-live="polite"
        >
          {successMessage}
        </p>
      ) : null}

      {formError ? (
        <p
          className="mb-6 rounded-md border border-red-500/50 bg-red-500/10 px-4 py-3 text-sm text-red-800 dark:text-red-200"
          role="alert"
        >
          {formError}
        </p>
      ) : null}

      <form className="flex flex-col gap-6" onSubmit={handleSubmit} noValidate>
        {fieldConfig.map((field) => {
          const id = `${baseId}-${field.key}`;
          const errorId = `${id}-error`;
          const error = fieldErrors[field.key];
          const describedBy = error ? errorId : undefined;

          return (
            <div key={field.key} className="flex flex-col gap-1.5">
              <label htmlFor={id} className="text-sm font-medium">
                {field.label}
                {field.required ? (
                  <span className="text-main" aria-hidden>
                    {" "}
                    *
                  </span>
                ) : (
                  <span className="text-black/50 dark:text-white/50 font-normal text-xs ml-1">
                    {t.contact.form.optional}
                  </span>
                )}
              </label>
              {field.type === "textarea" ? (
                <textarea
                  id={id}
                  name={field.key}
                  value={values[field.key]}
                  onChange={(e) => setField(field.key, e.target.value)}
                  rows={6}
                  autoComplete={field.autoComplete}
                  aria-invalid={Boolean(error)}
                  aria-describedby={describedBy}
                  aria-required={field.required ? true : undefined}
                  disabled={fieldsLocked}
                  className={`${inputClassName} min-h-35 resize-y`}
                />
              ) : (
                <input
                  id={id}
                  name={field.key}
                  type={field.type}
                  value={values[field.key]}
                  onChange={(e) => setField(field.key, e.target.value)}
                  autoComplete={field.autoComplete}
                  aria-invalid={Boolean(error)}
                  aria-describedby={describedBy}
                  aria-required={field.required ? true : undefined}
                  disabled={fieldsLocked}
                  className={inputClassName}
                />
              )}
              {error ? (
                <p
                  id={errorId}
                  className="text-sm text-red-600 dark:text-red-400"
                  role="alert"
                >
                  {error}
                </p>
              ) : null}
            </div>
          );
        })}

        <div className="pointer-events-none absolute -left-2500 h-px w-px overflow-hidden">
          <label htmlFor={`${baseId}-hp`}>Leave blank</label>
          <input
            id={`${baseId}-hp`}
            name="hp_field"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            data-1p-ignore="true"
            data-lpignore="true"
            defaultValue=""
          />
        </div>

        <div className="flex flex-col items-center gap-4">
          <p className="w-full text-left text-sm text-black/60 dark:text-white/60">
            {t.contact.legalLeadIn}{" "}
            <Link
              href={legalsHref}
              className="text-main underline-offset-2 hover:underline focus-visible:underline"
            >
              {t.contact.legalLink}
            </Link>
            {t.contact.legalSuffix}
          </p>
          <Button
            type="submit"
            variant="main"
            disabled={submitDisabled}
            aria-busy={isSubmitting}
            title={
              submitBlockedHint ? t.contact.form.submitHintBlocked : undefined
            }
            className="gap-2 w-full"
          >
            {isSubmitting ? (
              <>
                <LuLoaderCircle
                  className="size-4 shrink-0 animate-spin"
                  aria-hidden
                />
                <span>{t.contact.form.submitSending}</span>
              </>
            ) : serviceCheck.phase === "blocked" ? (
              t.contact.form.submitUnavailable
            ) : (
              t.contact.form.submit
            )}
          </Button>
          <p className="text-sm text-black/60 dark:text-white/60">
            {submitBlockedHint
              ? t.contact.form.submitHintFooter
              : t.contact.form.submitHintRequired}
          </p>
        </div>
      </form>
    </div>
  );
}
