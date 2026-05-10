import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MatrixCard } from './MatrixCard';

gsap.registerPlugin(ScrollTrigger);

const mockData = [
  {
    id: 1,
    title: "Industrial Sewing Machine",
    category: "Fashion & Apparel",
    condition: "Aesthetic Wear",
    span: "col-span-1 md:col-span-2 lg:col-span-2 row-span-2 text-4xl md:text-5xl", // Hero card
  },
  {
    id: 2,
    title: "Wacom Cintiq Tablet",
    category: "3D Design & Modeling",
    condition: "Mint Condition",
    span: "col-span-1", // Standard
  },
  {
    id: 3,
    title: "Chiaroscuro Studio Lighting Kit",
    category: "Graphic Design & Print",
    condition: "Mutated/Modified",
    span: "col-span-1 md:col-span-2 lg:col-span-1 row-span-2", // Tall card
  },
  {
    id: 4,
    title: "Ender 3 Pro 3D Printer",
    category: "3D Design & Modeling",
    condition: "Aesthetic Wear",
    span: "col-span-1", // Standard
  },
  {
    id: 5,
    title: "Brother Overlock Serger",
    category: "Fashion & Apparel",
    condition: "Mint Condition",
    span: "col-span-1", // Standard
  },
  {
    id: 6,
    title: "Risograph Drum - Bright Red",
    category: "Graphic Design & Print",
    condition: "Aesthetic Wear",
    span: "col-span-1 md:col-span-2 font-black lg:col-span-3 text-3xl", // Wide card
  }
];

export const ConditionMatrix = () => {
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    // 1. Staggered Scroll Reveal
    // Select all matrix cards within the container
    const cards = gsap.utils.toArray('.matrix-card') as HTMLElement[];
    
    gsap.from(cards, {
      scrollTrigger: {
        trigger: containerRef.current,
        start: 'top 80%', // Triggers when the top of container hits 80% of viewport
      },
      y: 100,
      opacity: 0,
      duration: 1.2,
      stagger: 0.1,
      ease: 'power4.out',
    });
  }, { scope: containerRef });

  return (
    <div 
      ref={containerRef}
      className="col-span-12 lg:col-span-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
    >
      {mockData.map((item) => (
        <MatrixCard
          key={item.id}
          title={item.title}
          condition={item.condition}
          span={item.span}
        />
      ))}
    </div>
  );
};
