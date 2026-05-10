import { useRef, useCallback } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export const TitanModel = () => {
  const meshRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const uniformsRef = useRef({
    uTime: { value: 0 },
    uMouse: { value: new THREE.Vector2(0, 0) }
  });

  useFrame((state) => {
    const time = state.clock.elapsedTime;
    const pointer = state.pointer; // Normalized pointer coordinates [-1, 1]
    
    // Physics & Interaction: Subtle Parallax based on User Pointer
    if (meshRef.current) {
      // Lerping rotation for buttery smooth easing during mouse movement
      meshRef.current.rotation.y = THREE.MathUtils.lerp(
        meshRef.current.rotation.y,
        pointer.x * 0.4,
        0.05
      );
      meshRef.current.rotation.x = THREE.MathUtils.lerp(
        meshRef.current.rotation.x,
        -pointer.y * 0.2,
        0.05
      );
    }

    // Update material uniforms to drive the fluid dynamic shaders
    if (materialRef.current) {
      uniformsRef.current.uTime.value = time;
      // Slightly ease the mouse interaction for organic liquid feeling
      uniformsRef.current.uMouse.value.lerp(pointer, 0.1);
    }
  });

  // Material/Shader Mutation
  const onBeforeCompile = useCallback((shader: THREE.Shader) => {
    // Inject custom uniforms
    shader.uniforms.uTime = uniformsRef.current.uTime;
    shader.uniforms.uMouse = uniformsRef.current.uMouse;

    // Inject Vertex Variables & 3D Simplex Pseudo-Noise Function
    shader.vertexShader = `
      uniform float uTime;
      uniform vec2 uMouse;
      varying vec3 vModelPos;
      
      // Minimal simplex noise replacement for fluid displacement
      vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
      vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
      vec4 permute(vec4 x) { return mod289(((x*34.0)+1.0)*x); }
      vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
      float snoise(vec3 v) {
        const vec2  C = vec2(1.0/6.0, 1.0/3.0) ;
        const vec4  D = vec4(0.0, 0.5, 1.0, 2.0);
        vec3 i  = floor(v + dot(v, C.yyy) );
        vec3 x0 = v - i + dot(i, C.xxx) ;
        vec3 g = step(x0.yzx, x0.xyz);
        vec3 l = 1.0 - g;
        vec3 i1 = min( g.xyz, l.zxy );
        vec3 i2 = max( g.xyz, l.zxy );
        vec3 x1 = x0 - i1 + C.xxx;
        vec3 x2 = x0 - i2 + C.yyy;
        vec3 x3 = x0 - D.yyy;
        i = mod289(i);
        vec4 p = permute( permute( permute(
                   i.z + vec4(0.0, i1.z, i2.z, 1.0 ))
                 + i.y + vec4(0.0, i1.y, i2.y, 1.0 ))
                 + i.x + vec4(0.0, i1.x, i2.x, 1.0 ));
        float n_ = 0.142857142857;
        vec3  ns = n_ * D.wyz - D.xzx;
        vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
        vec4 x_ = floor(j * ns.z);
        vec4 y_ = floor(j - 7.0 * x_ );
        vec4 x = x_ *ns.x + ns.yyyy;
        vec4 y = y_ *ns.x + ns.yyyy;
        vec4 h = 1.0 - abs(x) - abs(y);
        vec4 b0 = vec4( x.xy, y.xy );
        vec4 b1 = vec4( x.zw, y.zw );
        vec4 s0 = floor(b0)*2.0 + 1.0;
        vec4 s1 = floor(b1)*2.0 + 1.0;
        vec4 sh = -step(h, vec4(0.0));
        vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy ;
        vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww ;
        vec3 p0 = vec3(a0.xy,h.x);
        vec3 p1 = vec3(a0.zw,h.y);
        vec3 p2 = vec3(a1.xy,h.z);
        vec3 p3 = vec3(a1.zw,h.w);
        vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2, p2), dot(p3,p3)));
        p0 *= norm.x;
        p1 *= norm.y;
        p2 *= norm.z;
        p3 *= norm.w;
        vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
        m = m * m;
        return 42.0 * dot( m*m, vec4( dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3) ) );
      }
    ` + shader.vertexShader;

    // Displacement Logic 
    shader.vertexShader = shader.vertexShader.replace(
      '#include <begin_vertex>',
      `
      #include <begin_vertex>
      vModelPos = position;
      
      // Vertical blending mask: Bottom elements stay solid (0.0), top elements mutate (1.0)
      // Sphere radius is roughly 2.4 => Mapping Y from -1.0 to 1.5
      float blendMask = smoothstep(-1.0, 1.5, position.y);
      
      // Calculate continuous ambient noise
      float ambientNoise = snoise(position * 1.8 + uTime * 0.4);
      
      // Directional pointer interaction vector
      vec3 pointerDir = normalize(vec3(uMouse.x * 2.0, uMouse.y * 2.0, 1.0) - position);
      float pointerReact = max(0.0, dot(normal, pointerDir));
      
      // Combine effects and apply to transformed vertices ONLY on the top half
      float displacementAmount = (ambientNoise * 0.25 + pointerReact * 0.15) * blendMask;
      transformed += normal * displacementAmount;
      `
    );

    // Pass varying to Fragment
    shader.fragmentShader = `
      varying vec3 vModelPos;
    ` + shader.fragmentShader;

    // Mutate Roughness for Dual-Material effect
    // Bottom: Rough Matte Marble (~0.9) | Top: Liquid Metal (~0.05)
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <roughnessmap_fragment>',
      `
      float roughnessFactor = roughness;
      #ifdef USE_ROUGHNESSMAP
        vec4 texelRoughness = texture2D( roughnessMap, vUv );
        roughnessFactor *= texelRoughness.g;
      #endif
      
      float blendR = smoothstep(-1.0, 1.5, vModelPos.y);
      roughnessFactor = mix(0.9, 0.05, blendR);
      `
    );

    // Mutate Metalness for Dual-Material effect
    // Bottom: Dielectric (0.0) | Top: Pure Metal (1.0)
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <metalnessmap_fragment>',
      `
      float metalnessFactor = metalness;
      #ifdef USE_METALNESSMAP
        vec4 texelMetalness = texture2D( metalnessMap, vUv );
        metalnessFactor *= texelMetalness.b;
      #endif
      
      float blendM = smoothstep(-1.0, 1.5, vModelPos.y);
      metalnessFactor = mix(0.0, 1.0, blendM);
      `
    );
    
    // Morph Diffuse Albedo
    shader.fragmentShader = shader.fragmentShader.replace(
        '#include <color_fragment>',
        `
        #include <color_fragment>
        float blendC = smoothstep(-1.0, 1.5, vModelPos.y);
        vec3 marbleColor = vec3(0.9, 0.9, 0.9);
        vec3 liquidSilver = vec3(0.85, 0.88, 0.92);
        diffuseColor.rgb = mix(marbleColor, liquidSilver, blendC);
        `
    );
  }, []);

  return (
    <mesh ref={meshRef}>
      {/* 
        High-fidelity sphere geometry as placeholder for the Classical Marble Bust.
        Needs high segments count (256x256) to prevent jagged noise displacement.
      */}
      <sphereGeometry args={[2.2, 256, 256]} />
      <meshPhysicalMaterial 
        ref={materialRef}
        color="#F5F5F5"
        roughness={0.9}
        metalness={0.0}
        onBeforeCompile={onBeforeCompile}
        transparent={false} // Keeping it fully opaque for performance
      />
    </mesh>
  );
};
