import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';

interface HeroUIProps {
  scrollContainer: React.RefObject<HTMLDivElement | null>;
}

export const HeroUI = ({ scrollContainer }: HeroUIProps) => {
  const ctaRef = useRef<HTMLButtonElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const uiWrapperRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    // 1. Scrollytelling: Move massive text out of view during scroll execution
    gsap.to(headlineRef.current, {
      scrollTrigger: {
        trigger: scrollContainer.current,
        start: 'top top',
        end: 'bottom top',
        scrub: 1,
      },
      y: 200, // Translates down Y-axis
      opacity: 0,
      ease: 'power4.out',
    });

    // 2. Magnetic Interactive Hover Effect for CTA Button
    if (ctaRef.current) {
        const button = ctaRef.current;
        
        const hoverHandler = (e: MouseEvent) => {
            const rect = button.getBoundingClientRect();
            // Calculate mouse distance from center of the button
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;
            
            gsap.to(button, {
                x: x * 0.35,
                y: y * 0.35,
                ease: 'power2.out',
                duration: 0.4
            });
        };
        
        const leaveHandler = () => {
            // Elastic snap-back on mouse leave
            gsap.to(button, {
                x: 0,
                y: 0,
                ease: 'elastic.out(1, 0.4)',
                duration: 0.8
            });
        };

        button.addEventListener('mousemove', hoverHandler);
        button.addEventListener('mouseleave', leaveHandler);

        return () => {
            button.removeEventListener('mousemove', hoverHandler);
            button.removeEventListener('mouseleave', leaveHandler);
        };
    }
  }, { scope: uiWrapperRef });

  return (
    <div 
      ref={uiWrapperRef}
      // Wrapper MUST be pointer-events-none so mouse events can pass through to the 3D Canvas
      className="absolute inset-0 z-10 pointer-events-none flex flex-col justify-end p-8 pb-16 md:p-16 h-full"
    >
      <div className="grid grid-cols-12 gap-x-4 w-full max-w-[1800px] mx-auto items-end">
        
        {/* The Brutalist Display Typography */}
        <div className="col-span-12 md:col-span-10">
          <h1 
            ref={headlineRef}
            className="text-[12vw] md:text-[10vw] font-black uppercase tracking-tighter leading-[0.8] text-[#F5F5F5] mix-blend-difference"
            style={{ fontFamily: '"Inter", sans-serif' }}
          >
            Exchange.<br/>
            Mutate.<br/>
            Create.
          </h1>
        </div>
        
        {/* Glassmorphic Auto-Pointer CTA */}
        <div className="col-span-12 md:col-span-2 flex justify-start md:justify-end mt-12 md:mt-0">
          <button 
            ref={ctaRef}
            // Overriding the pointer restriction solely for the button
            className="pointer-events-auto bg-white/5 backdrop-blur-xl border border-white/10 text-[#F5F5F5] font-semibold uppercase tracking-widest text-[10px] md:text-xs px-8 py-10 md:px-10 md:py-16 rounded-full transition-colors hover:bg-white/10 will-change-transform"
          >
            Enter the Exchange
          </button>
        </div>
        
      </div>
    </div>
  );
};
