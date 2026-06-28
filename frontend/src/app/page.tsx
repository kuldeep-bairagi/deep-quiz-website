import Hero from '../components/landing/Hero';
import Features from '../components/landing/Features';
import HowItWorks from '../components/landing/HowItWorks';
import Categories from '../components/landing/Categories';
import Statistics from '../components/landing/Statistics';
import Testimonials from '../components/landing/Testimonials';
import Pricing from '../components/landing/Pricing';
import FAQ from '../components/landing/FAQ';
import Blog from '../components/landing/Blog';
import Newsletter from '../components/landing/Newsletter';

export default function Home() {
  return (
    <>
      <div className="bg-glow" />
      <Hero />
      <Features />
      <HowItWorks />
      <Categories />
      <Statistics />
      <Testimonials />
      <Pricing />
      <FAQ />
      <Blog />
      <Newsletter />
    </>
  );
}
