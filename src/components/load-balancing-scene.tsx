"use client";

import {Canvas, useFrame} from "@react-three/fiber";
import {Html, Line, OrbitControls} from "@react-three/drei";
import {useMemo, useRef} from "react";
import type {Mesh} from "three";

type ScaleMode = "vertical" | "horizontal";
type Props = {scale: ScaleMode; unhealthy: number | null; distribution: number[]; stateful: boolean};
const serverX = [-2.4, -0.8, 0.8, 2.4];

function TrafficPacket({target, offset, failed}: {target: [number, number, number]; offset: number; failed: boolean}) {
  const ref = useRef<Mesh>(null!);
  useFrame(({clock}) => {
    const t = (clock.elapsedTime * 0.32 + offset) % 1;
    ref.current.position.set(-0.8 + (target[0] + 0.8) * t, 0.42 + Math.sin(t * Math.PI) * 0.55, target[2] + 0.12);
  });
  return <mesh ref={ref}><sphereGeometry args={[0.065, 10, 10]}/><meshStandardMaterial color={failed ? "#d97757" : "#3978df"} emissive={failed ? "#d97757" : "#3978df"} emissiveIntensity={0.5}/></mesh>;
}

function SceneContent({scale, unhealthy, distribution, stateful}: Props) {
  const count = scale === "vertical" ? 1 : 4;
  const positions = useMemo(() => Array.from({length: count}, (_, i): [number, number, number] => [scale === "vertical" ? 2 : serverX[i], -0.15, 0]), [count, scale]);
  const routes = useMemo(() => {
    const active: number[] = [];
    distribution.forEach((value, index) => {
      if (index !== unhealthy) for (let n = 0; n < Math.min(value, 8); n += 1) active.push(index);
    });
    if (!active.length) return [];
    return Array.from({length: Math.min(18, active.length)}, (_, i) => active[Math.floor(i * active.length / Math.min(18, active.length))]);
  }, [distribution, unhealthy]);
  return <>
    <ambientLight intensity={1.7}/>
    <directionalLight position={[3, 6, 5]} intensity={1.8}/>
    <gridHelper args={[10, 20, "#dce6f1", "#edf2f8"]} position={[0, -1.05, 0]}/>
    <mesh position={[-3.6, -0.15, 0]}><boxGeometry args={[1.05, 0.72, 0.62]}/><meshStandardMaterial color="#93c5fd"/></mesh>
    <Html position={[-3.6, -0.85, 0]} center style={{fontSize:"10px",fontWeight:700,color:"#34445b"}}>CLIENTS</Html>
    <Line points={[[-3.05,-0.15,0],[-1.45,-0.15,0]]} color="#74a4e8" lineWidth={2}/>
    <mesh position={[-0.8, -0.15, 0]}><boxGeometry args={[1.2, 0.82, 0.7]}/><meshStandardMaterial color="#7da9ee"/></mesh>
    <Html position={[-0.8, -0.85, 0]} center style={{fontSize:"10px",fontWeight:700,color:"#34445b"}}>LOAD BALANCER</Html>
    {positions.map((position, index) => {
      const failed = unhealthy === index;
      const size = scale === "vertical" ? [1.55, 1.2, 0.82] as [number,number,number] : [1.05,0.78,0.68] as [number,number,number];
      return <group key={index}>
        <Line points={[[-0.2,-0.15,0],position]} color={failed ? "#e4b3a8" : "#74a4e8"} lineWidth={failed ? 1 : 2} dashed={failed}/>
        <mesh position={position}><boxGeometry args={size}/><meshStandardMaterial color={failed ? "#d6dce5" : "#68c7b5"} emissive={failed ? "#000000" : "#d5f5ed"} emissiveIntensity={0.12}/></mesh>
        <Html position={[position[0], -0.9, 0]} center style={{fontSize:"10px",fontWeight:700,color:failed?"#b66c5d":"#34445b",whiteSpace:"nowrap"}}>{failed ? "OFFLINE" : scale === "vertical" ? "LARGE APP INSTANCE" : `APP INSTANCE ${index + 1}`}</Html>
      </group>;
    })}
    {routes.map((target, index) => <TrafficPacket key={index} target={positions[target]} offset={index / Math.max(routes.length, 1)} failed={false}/>)}
    {stateful && <group position={[0,-0.85,-1.1]}><mesh><boxGeometry args={[1.4,.38,.35]}/><meshStandardMaterial color="#f2c47c"/></mesh><Html position={[0,-.4,0]} center style={{fontSize:"9px",color:"#8b6b35",whiteSpace:"nowrap"}}>SESSION AFFINITY</Html></group>}
    {!stateful && <group position={[0,-.85,-1.1]}><mesh><boxGeometry args={[1.4,.38,.35]}/><meshStandardMaterial color="#b8a7ec"/></mesh><Html position={[0,-.4,0]} center style={{fontSize:"9px",color:"#7566a3",whiteSpace:"nowrap"}}>SHARED SESSION STORE</Html></group>}
    <OrbitControls enablePan={false} minDistance={7} maxDistance={15} minPolarAngle={0.65} maxPolarAngle={1.8}/>
  </>;
}

export default function LoadBalancingScene(props: Props) {
  return <Canvas camera={{position:[0,4.4,10],fov:42}} dpr={[1,1.5]}>
    <color attach="background" args={["#f8fbff"]}/>
    <SceneContent {...props}/>
  </Canvas>;
}
