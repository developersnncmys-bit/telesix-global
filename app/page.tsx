import Nav from "@/components/Nav";
import ScrollBackground from "@/components/ScrollBackground";
import { SharedLightDarkProvider } from "@/components/SharedLightDarkProvider";
import Hero from "@/components/sections/Hero";
import ScaleMetrics from "@/components/sections/ScaleMetrics";
import WhoWeAre from "@/components/sections/WhoWeAre";
import AIShift from "@/components/sections/AIShift";
import ValuePillars from "@/components/sections/ValuePillars";
import EverythingOneTeam from "@/components/sections/EverythingOneTeam";
import Industries from "@/components/sections/Industries";
import Outcomes from "@/components/sections/Outcomes";
import WhyBrands from "@/components/sections/WhyBrands";
import Testimonials from "@/components/sections/Testimonials";
import Insights from "@/components/sections/Insights";
import FAQ from "@/components/sections/FAQ";
import LifeAtTelesix from "@/components/sections/LifeAtTelesix";
import Footer from "@/components/sections/Footer";

export default function Page() {
  return (
    <main className="relative">
      <Nav />

      {/* Hero section */}
      <Hero />

      <ScrollBackground>

        {/* Shared dark background:
            Beyond Numbers + AI Shift + Value Pillars */}
        <div
          className="relative isolate overflow-hidden rounded-none"
          style={{
            borderRadius: 0,
            background: `
              radial-gradient(
                65% 55% at 15% 100%,
                rgba(67, 122, 143, 0.18) 0%,
                transparent 70%
              ),
              radial-gradient(
                60% 50% at 85% 100%,
                rgba(101, 65, 187, 0.20) 0%,
                transparent 70%
              ),
              linear-gradient(
                180deg,
                #000000 0%,
                #040143 20%,
                #232B5E 55%,
                #19204A 80%,
                #111632 100%
              )
            `,
          }}
        >
          {/* Who we are */}
          <WhoWeAre />

          {/* Beyond Numbers */}
          <ScaleMetrics />

          {/* AI Shift — expanded card width */}
          <div className="relative w-full mx-auto max-w-[1460px] px-4 md:px-6 lg:px-8">
            <AIShift />
          </div>

          {/* Value Pillars */}
          <ValuePillars />
        </div>

        {/* Capabilities, Industries, Outcomes, Why Telesix */}
        <SharedLightDarkProvider>

          <div id="capabilities">
            <EverythingOneTeam />
          </div>

          <div id="industries">
            <Industries />
          </div>

          <div id="outcomes">
            <Outcomes />
          </div>

          <div id="why">
            <WhyBrands />
          </div>

          <Testimonials />

        </SharedLightDarkProvider>

        {/* Shared light background:
            Insights + FAQ + Life at Telesix */}
        <div
          className="relative"
          style={{
            background:
              "linear-gradient(180deg, #FFFFFF 0%, #e4edfb 100%)",
          }}
        >
          <div id="insights">
            <Insights />
          </div>

          <FAQ />

          <LifeAtTelesix />
        </div>

      </ScrollBackground>

      <Footer />
    </main>
  );
}