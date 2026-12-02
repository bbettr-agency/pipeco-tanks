import FunnelHeader from "@/components/get-a-quote/funnel-header";
import FunnelFooter from "@/components/get-a-quote/funnel-footer";

/**
 * Dedicated paid-advertising funnel layout. The root layout hides the full
 * site header/footer on these routes (see HideOnFunnel); this layout supplies
 * the minimal funnel chrome instead. Consent, motion and the Meta Pixel still
 * come from the root layout — nothing is initialised twice.
 */
export default function GetAQuoteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <FunnelHeader />
      {children}
      <FunnelFooter />
    </>
  );
}
