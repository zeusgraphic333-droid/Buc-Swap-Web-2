import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';

interface MatrixCardProps {
  title: string;
  condition: string;
  span: string;
}

export const MatrixCard = ({ title, condition, span }: MatrixCardProps) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const card = cardRef.current;
    const content = contentRef.current;
    if (!card || !content) return;

    // Magnetic Hover Effect Math
    // We calculate the center of the card, and map the mouse position to a small transform range
    const handleMouseMove = (e: MouseEvent) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      
      // Rotate the card slightly towards the cursor to create a 3D depth effect
      // Translate the card slightly towards the cursor
      gsap.to(card, {
        x: x * 0.05,
        y: y * 0.05,
        rotationY: x * 0.03, // mapped arbitrarily for a subtle tilt
        rotationX: -y * 0.03,
        ease: 'power2.out',
        duration: 0.6,
        transformPerspective: 1000 // Required for 3D rotation effect
      });
      
      // Add a deeper parallax for the inner text content
      gsap.to(content, {
        x: x * 0.1,
        y: y * 0.1,
        ease: 'power2.out',
        duration: 0.6
      });
    };

    const handleMouseLeave = () => {
      // Elastic snap back to default resting zero-state
      gsap.to(card, {
        x: 0,
        y: 0,
        rotationY: 0,
        rotationX: 0,
        ease: 'elastic.out(1, 0.4)',
        duration: 1
      });
      
      gsap.to(content, {
        x: 0,
        y: 0,
        ease: 'elastic.out(1, 0.4)',
        duration: 1
      });
    };

    card.addEventListener('mousemove', handleMouseMove);
    card.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      card.removeEventListener('mousemove', handleMouseMove);
      card.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, { scope: cardRef });

  return (
    <div 
      ref={cardRef}
      className={`matrix-card relative flex flex-col group min-h-[300px] border border-white/10 bg-white/5 backdrop-blur-md overflow-hidden cursor-pointer ${span}`}
    >
      {/* Dark gradient image placeholder */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#111] to-[#030303] z-0 transition-transform duration-700 group-hover:scale-105"></div>
      
      {/* Static grid noise on image for texture */}
      <div className="absolute inset-0 opacity-20 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI4IiBoZWlnaHQ9IjgiPjxyZWN0IHdpZHRoPSI4IiBoZWlnaHQ9IjgiIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNCIvPjwvc3ZnPg==')] z-0"></div>

      {/* Glassmorphic Condition Badge */}
      <div className="absolute top-4 right-4 z-10 px-4 py-2 bg-white/10 backdrop-blur-lg border border-white/10 text-[10px] uppercase tracking-widest font-mono text-white/90 shadow-2xl mix-blend-difference">
        {condition}
      </div>

      <div 
        ref={contentRef}
        className="relative z-10 p-8 flex flex-col h-full justify-end"
      >
        <h4 className="font-black uppercase tracking-tighter leading-[0.9] text-2xl mix-blend-difference">
          {title}
        </h4>
        
        {/* Subtle decorative interactive line element */}
        <div className="w-8 h-1 bg-white/30 mt-6 group-hover:w-full group-hover:bg-white transition-all duration-500 ease-out mix-blend-difference"></div>
      </div>
    </div>
  );
};
