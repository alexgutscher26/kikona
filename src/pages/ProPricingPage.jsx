// Dev-only wrapper for the reference Pro block. The block is Tailwind-first and the docs app's base
// CSS resets spacing and type, so the app shell would strip its styles; the preview therefore lives
// in its own document (`pro-pricing-preview/`) and is framed here.
export default function ProPricingPage() {
  return (
    <main className="h-screen w-full">
      <iframe
        src="/pro-pricing-preview/index.html"
        title="Pro pricing block preview"
        className="h-full w-full border-0"
      />
    </main>
  );
}
