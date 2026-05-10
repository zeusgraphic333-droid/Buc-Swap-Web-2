import { Hero } from './components/Hero';
import { Marketplace } from './components/Marketplace';

export default function App() {
  return (
    <div className="bg-[#030303] text-[#F5F5F5] selection:bg-white/20 selection:text-white">
      <Hero />
      <Marketplace />
      
      {/* Allow extra scrolling to showcase scroll triggers fully */}
      <div className="h-screen bg-[#030303]"></div>
    </div>
  );
}
