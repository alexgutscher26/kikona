import PricingSection from '../pro-src/pricing-02/pricing-02';

export default function App() {
  return (
    <main>
      <div className="bg-[#09090b]">
        <PricingSection theme="dark" />
      </div>
      <div className="border-t border-zinc-800 bg-white">
        <PricingSection theme="light" />
      </div>
    </main>
  );
}
