import { DevSniffStarter } from "@/src/panel/devsniff-starter";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-8 px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <section className="glass-panel overflow-hidden rounded-[32px]">
        <div className="grid gap-8 px-6 py-8 lg:grid-cols-[1.1fr_0.9fr] lg:px-10 lg:py-10">
          <div>
            <p className="text-xs uppercase tracking-[0.34em] text-[var(--ink-soft)]">
              DevSniff Starter
            </p>
            <h1 className="mt-4 max-w-3xl text-4xl font-semibold leading-tight text-[var(--ink-strong)] sm:text-5xl">
              A coded foundation for the API capture and mockup workflow.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-8 text-[var(--ink-soft)] sm:text-lg">
              This starter turns the empty Next.js app into a working DevSniff
              sandbox: mock network captures, request inspection, smart header
              cleanup and generated Fetch, Axios and TypeScript snippets.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Badge>Session capture</Badge>
              <Badge>Request explorer</Badge>
              <Badge>Smart cleaning</Badge>
              <Badge>Code generation</Badge>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-1">
            <FeatureCard
              kicker="What is already wired"
              title="Starter scope"
              copy="Shared types, mock captured calls, generators and a panel-like UI are ready to extend."
            />
            <FeatureCard
              kicker="Next coding step"
              title="Chrome DevTools bridge"
              copy="Replace the local fixture source with the DevTools Network API and keep the rest of the UI contract stable."
            />
          </div>
        </div>
      </section>

      <DevSniffStarter />

      <section className="grid gap-4 lg:grid-cols-3">
        <FeatureCard
          kicker="Architecture"
          title="Shared-first modules"
          copy="Core logic now lives under extension/shared, with typed wrappers in src/ so the starter and the MV3 panel stay aligned."
        />
        <FeatureCard
          kicker="Workflow"
          title="Mock first, APIs second"
          copy="The UI and codegen are already testable without Chrome APIs, which keeps the build loop fast while shaping the product."
        />
        <FeatureCard
          kicker="Delivery"
          title="Ready for iteration"
          copy="You can now add real capture adapters, persistence and clipboard polish without cleaning boilerplate first."
        />
      </section>
    </main>
  );
}

function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full border border-white/12 bg-white/4 px-4 py-2 text-xs font-medium uppercase tracking-[0.22em] text-[var(--ink-strong)]">
      {children}
    </span>
  );
}

function FeatureCard({
  copy,
  kicker,
  title,
}: {
  copy: string;
  kicker: string;
  title: string;
}) {
  return (
    <article className="glass-panel rounded-[26px] p-5">
      <p className="text-xs uppercase tracking-[0.24em] text-[var(--ink-soft)]">
        {kicker}
      </p>
      <h2 className="mt-3 text-2xl font-semibold text-[var(--ink-strong)]">
        {title}
      </h2>
      <p className="mt-3 text-sm leading-7 text-[var(--ink-soft)]">{copy}</p>
    </article>
  );
}
