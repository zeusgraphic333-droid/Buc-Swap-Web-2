import { useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { TitanModel } from './TitanModel';
import { HeroUI } from './HeroUI';
import { CanvasEnvironment } from './CanvasEnvironment';

gsap.registerPlugin(ScrollTrigger);

export const Hero = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasWrapperRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    // Camera ScrollTrigger Simulation: GSAP controls the canvas wrapper's transform.
    // As the user scrolls through the 200vh container, the Titan scale down
    // and correctly translates to serve as a persistent navigational anchor.
    gsap.to(canvasWrapperRef.current, {
      scrollTrigger: {
        trigger: containerRef.current,
        start: 'top top',
        end: 'bottom top',
        scrub: 1, // Smooth scrub
      },
      scale: 0.25,
      // CSS calculation ensures the canvas stays perfectly stationed at Top Right
      x: '35vw',  
      y: '-30vh',
      ease: 'power2.inOut',
    });
  }, { scope: containerRef });

  return (
    // Height determines the total scrolling duration for the Hero sequence
    <div ref={containerRef} className="relative h-[200vh] w-full">
      {/* 
        Sticky container locks the view during scroll.
        It un-sticks when the container bottom is reached.
      */}
      <div className="sticky top-0 h-screen w-full overflow-hidden bg-[#030303]">
        
        {/* WebGL Canvas Layer (z-index: 0) */}
        <div ref={canvasWrapperRef} className="absolute inset-0 z-0 origin-center">
          <Canvas 
            camera={{ position: [0, 0, 7], fov: 45 }}
            gl={{ antialias: true, alpha: true }}
          >
            <CanvasEnvironment />
            <TitanModel />
          </Canvas>
        </div>

        {/* UI DOM Layer (z-index: 10) */}
        {/* We pass the containerRef if UI needs to sync scroll actions alongside it */}
        <HeroUI scrollContainer={containerRef} />
      </div>
    </div>
  );
};
