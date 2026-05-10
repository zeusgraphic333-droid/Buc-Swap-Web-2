import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ArrowRight } from 'lucide-react';

const navItems = [
  "3D Design & Modeling",
  "Fashion & Apparel Construction",
  "Graphic Design & Print",
  "The EREBUS Exclusive Archive"
];

export const CurriculumNav = () => {
  const navRef = useRef<HTMLElement>(null);

  // Interaction: GSAP hover is handled per item using vanilla JS event listeners or React events
  // For precise control per item without re-rendering, we can use refs
  const itemRefs = useRef<(HTMLAnchorElement | null)[]>([]);

  useGSAP(() => {
    itemRefs.current.forEach((el) => {
      if (!el) return;
      
      const arrow = el.querySelector('.nav-arrow');
      const text = el.querySelector('.nav-text');

      const enterHandler = () => {
        gsap.to(text, { x: 20, ease: 'power3.out', duration: 0.4 });
        gsap.to(arrow, { opacity: 1, x: 0, ease: 'power3.out', duration: 0.4 });
        gsap.to(el, { backgroundColor: 'rgba(255,255,255,0.05)', ease: 'power2.out', duration: 0.3 });
      };

      const leaveHandler = () => {
        gsap.to(text, { x: 0, ease: 'power3.out', duration: 0.4 });
        gsap.to(arrow, { opacity: 0, x: -10, ease: 'power3.out', duration: 0.4 });
        gsap.to(el, { backgroundColor: 'transparent', ease: 'power2.out', duration: 0.3 });
      };

      el.addEventListener('mouseenter', enterHandler);
      el.addEventListener('mouseleave', leaveHandler);

      return () => {
        el.removeEventListener('mouseenter', enterHandler);
        el.removeEventListener('mouseleave', leaveHandler);
      };
    });
  }, { scope: navRef });

  return (
    <nav 
      ref={navRef}
      className="col-span-12 lg:col-span-4 sticky top-24 pt-12 self-start hidden md:block"
    >
      <div className="flex flex-col border border-white/10 bg-[#030303]/80 backdrop-blur-md">
        <h3 className="px-8 py-6 text-xs uppercase tracking-widest text-white/40 border-b border-white/10 font-mono">
          Index / Tool-Swap
        </h3>
        {navItems.map((item, i) => (
          <a
            key={item}
            href={`#${item.replace(/ /g, '-').toLowerCase()}`}
            ref={el => itemRefs.current[i] = el}
            className="group relative flex items-center px-8 py-10 border-b border-white/10 last:border-b-0 overflow-hidden cursor-pointer no-underline mix-blend-difference"
          >
            <ArrowRight className="nav-arrow absolute left-8 opacity-0 -translate-x-2 text-white w-6 h-6" />
            <span className="nav-text text-3xl font-black uppercase tracking-tighter leading-none transition-colors">
              {item}
            </span>
          </a>
        ))}
      </div>
    </nav>
  );
};
