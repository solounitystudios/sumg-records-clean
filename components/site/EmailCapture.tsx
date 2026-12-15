"use client";

import { useState, useTransition } from "react";
import { subscribeEmail } from "@/app/actions/subscribe";

interface Props {
  source?: string;
  variant?: "inline" | "stacked";
  heading?: string;
  subtext?: string;
}

export function EmailCapture({
  source = "site",
  variant = "inline",
  heading,
  subtext,
}: Props) {
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    data.set("source", source);

    startTransition(async () => {
      try {
        const result = await subscribeEmail(data);
        if (result.success) {
          setStatus("success");
          form.reset();
        } else {
          setStatus("error");
          setErrorMsg(result.error ?? "Your email wasn’t saved. Please try again.");
        }
      } catch {
        setStatus("error");
        setErrorMsg("We couldn’t confirm your signup. Please try again.");
      }
    });
  }

  if (status === "success") {
    return (
      <div role="status" className="text-xs text-white/75 py-2">
        This email is on the free Label List.
      </div>
    );
  }

  return (
    <div>
      {heading && (
        <p className="text-[10px] tracking-[0.3em] uppercase text-white/75 mb-3">
          {heading}
        </p>
      )}
      {subtext && <p className="text-xs text-white/75 mb-4">{subtext}</p>}
      <form
        onSubmit={handleSubmit}
        className={
          variant === "inline"
            ? "flex flex-col sm:flex-row gap-2"
            : "flex flex-col gap-2"
        }
      >
        <input
          type="email"
          name="email"
          aria-label="Email address for the free Label List"
          autoComplete="email"
          maxLength={254}
          required
          placeholder="your@email.com"
          className="min-w-0 min-h-11 flex-1 bg-transparent border border-white/30 px-4 py-2.5 text-sm text-white placeholder-white/65 focus:border-white/30 focus:outline-none transition-colors duration-300"
        />
        <button
          type="submit"
          disabled={isPending}
          className="min-h-11 bg-white text-black text-[10px] tracking-[0.25em] uppercase px-6 py-2.5 hover:bg-white/90 disabled:opacity-50 transition-colors whitespace-nowrap"
        >
          {isPending ? "Saving…" : "Subscribe"}
        </button>
      </form>
      {status === "error" && (
        <p role="alert" className="text-xs text-red-300 mt-2">{errorMsg}</p>
      )}
    </div>
  );
}
