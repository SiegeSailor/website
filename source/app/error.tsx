"use client";

import Message from "@/components/Message";

export default function ({
  error,
  reset,
}: Readonly<{ error: Error & { digest?: string }; reset: () => void }>) {
  return (
    <Message
      label={[error.name, error.digest].filter(Boolean).join(" · ")}
      title="Something went wrong"
      description={error.message}
      onLeave={reset}
    >
      <button
        type="button"
        onClick={reset}
        className="rounded-small bg-primary px-3.5 py-1.5 text-small text-primary-foreground"
      >
        Retry
      </button>
    </Message>
  );
}
