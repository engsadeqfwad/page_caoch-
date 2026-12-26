import { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import WhyResultsDifferent from '../components/WhyResultsDifferent';
import PathCards from '../components/PathCards';
import NutritionSection from '../components/NutritionSection';
import JourneyTimeline from '../components/JourneyTimeline';
import OutcomesSection from '../components/OutcomesSection';
import CommunitySection from '../components/CommunitySection';
import PricingSection from '../components/PricingSection';
import FAQ from '../components/FAQ';
import FinalCTA from '../components/FinalCTA';
import Footer from '../components/Footer';
import { useLang } from '../context/language';

export default function HomePage() {
  const [path, setPath] = useState('');
  const { dir, lang } = useLang();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -60px 0px' }
    );

    const elements = document.querySelectorAll('.animate-on-scroll');
    elements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  return (
    <div className={`min-h-screen bg-dark-950 ${lang === 'ar' ? 'text-right' : 'text-left'}`} dir={dir}>
      <Navbar />
      <main>
        <Hero />
        <WhyResultsDifferent />
        <PathCards selectPath={setPath} />
        <NutritionSection />
        <JourneyTimeline />
        <OutcomesSection />
        <CommunitySection />
        <PricingSection path={path} />
        <FAQ />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
}
