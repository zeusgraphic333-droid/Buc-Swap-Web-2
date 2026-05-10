import { CurriculumNav } from './CurriculumNav';
import { ConditionMatrix } from './ConditionMatrix';

export const Marketplace = () => {
  return (
    <section className="relative min-h-screen bg-[#030303] text-[#F5F5F5] py-20 px-4 md:px-8 overflow-hidden z-10 border-t border-white/5">
      {/* Subtle grid background for Brutalist aesthetic */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none opacity-50"></div>
      
      <div className="relative max-w-[1800px] mx-auto grid grid-cols-12 gap-8 items-start">
        <CurriculumNav />
        <ConditionMatrix />
      </div>
    </section>
  );
};
