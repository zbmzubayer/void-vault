import { IconCheck, IconServerOff } from "@tabler/icons-react";

const guarantees = [
  "Master password never transmitted or stored",
  "Encryption keys derived and held only on your device",
  "Argon2id key derivation with OWASP-aligned parameters",
  "Authenticated encryption (AES-256-GCM) for every vault item",
  "Rotating refresh tokens with per-session revocation",
  "Append-only audit log for every security-relevant event",
];

export function Security() {
  return (
    <section id="security" className="border-border/60 border-t bg-muted/30">
      <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:py-28">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-1 font-medium text-muted-foreground text-xs">
            <IconServerOff className="size-3.5" />
            Trust nothing, verify everything
          </span>
          <h2 className="mt-6 text-balance font-semibold text-3xl tracking-tight sm:text-4xl">
            A breach of our servers exposes nothing.
          </h2>
          <p className="mt-4 max-w-lg text-pretty text-lg text-muted-foreground">
            Zero-knowledge isn't a marketing claim — it's an architecture. With no plaintext and no
            keys on our side, the worst-case scenario for us is a non-event for you.
          </p>
        </div>

        <ul className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
          {guarantees.map((guarantee) => (
            <li
              key={guarantee}
              className="flex items-start gap-3 border-border/60 border-b py-3.5 first:pt-0 last:border-0 last:pb-0"
            >
              <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-success/15">
                <IconCheck className="size-3.5 text-success" />
              </span>
              <span className="text-sm leading-relaxed">{guarantee}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
