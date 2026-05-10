import { Environment, Lightformer } from '@react-three/drei';

export const CanvasEnvironment = () => {
  return (
    <>
      <ambientLight intensity={0.4} color="#ffffff" />
      
      {/* Harsh, directional chiaroscuro lighting */}
      <directionalLight 
        position={[8, 12, 4]} 
        intensity={3.5} 
        color="#F5F5F5" 
      />
      <directionalLight 
        position={[-8, -8, -4]} 
        intensity={0.8} 
        color="#F5F5F5" 
      />
      
      {/* 
        High-contrast studio environment map 
        Exclusively used to drive the liquid metal reflections on the top-half mutated mesh 
      */}
      <Environment resolution={256}>
        <group rotation={[-Math.PI / 4, -0.3, 0]}>
          <Lightformer intensity={4} rotation-y={Math.PI / 2} position={[-5, 1, -1]} scale={[20, 0.1, 1]} />
          <Lightformer rotation-y={Math.PI / 2} position={[-5, -1, -1]} scale={[20, 0.5, 1]} />
          <Lightformer rotation-y={-Math.PI / 2} position={[10, 1, 0]} scale={[20, 1, 1]} />
          <Lightformer color="#ffffff" intensity={2} rotation-y={Math.PI / 2} position={[-5, -1, -1]} scale={[20, 1, 1]} />
        </group>
      </Environment>
    </>
  );
};
