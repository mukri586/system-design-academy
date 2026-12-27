"use client";
import {Canvas,useFrame} from "@react-three/fiber";
import {Html,Line,OrbitControls} from "@react-three/drei";
import {useMemo,useRef} from "react";
import type {Mesh} from "three";
import {type ArchitectureDefinition,type ArchitectureNode} from "@/data/architectures";
const palette:Record<string,string>={client:"#93c5fd",gateway:"#7da9ee",service:"#68c7b5",database:"#b8a7ec",queue:"#f2c47c",cache:"#8bcbd1",cdn:"#a9b9ef",worker:"#8fc8a8","rate-limiter":"#f2b36f",idempotency:"#9b9be8","circuit-breaker":"#e89b9b",auth:"#a5b6ef",registry:"#82c8bd",lock:"#d6b27d",observability:"#8ca9d8"};
function Packet({from,to,offset}:{from:[number,number,number];to:[number,number,number];offset:number}){
const ref=useRef<Mesh>(null!);
useFrame(({clock})=>{const t=(clock.elapsedTime*.28+offset)%1;ref.current.position.set(from[0]+(to[0]-from[0])*t,from[1]+(to[1]-from[1])*t,from[2]+(to[2]-from[2])*t+.12);});
return <mesh ref={ref}><sphereGeometry args={[.075,12,12]}/><meshStandardMaterial color="#3978df" emissive="#3978df" emissiveIntensity={.55}/></mesh>;
}
function Node({data,failed,selected,onSelect}:{data:ArchitectureNode;failed:boolean;selected:boolean;onSelect:(id:string)=>void}){
const color=failed?"#cbd5e1":palette[data.kind];
return <group position={data.position} onClick={e=>{e.stopPropagation();onSelect(data.id);}}>
<mesh><boxGeometry args={[1.25,.7,.64]}/><meshStandardMaterial color={color} roughness={.45} emissive={selected?"#dbeafe":"#000000"} emissiveIntensity={selected?0.45:0}/></mesh>
<mesh position={[0,0,.33]}><boxGeometry args={[.88,.28,.025]}/><meshStandardMaterial color="#f8fbff"/></mesh>
<Html position={[0,-.62,0]} center distanceFactor={10} style={{pointerEvents:"none",whiteSpace:"nowrap",color:"#34445b",fontSize:"11px",fontWeight:700,textAlign:"center"}}>{data.label}<div style={{fontSize:"9px",fontWeight:500,color:"#74839a"}}>{failed?"Offline":data.subtitle}</div></Html></group>;
}
function Content({definition,failedNodes,selectedNode,onSelect}:{definition:ArchitectureDefinition;failedNodes:string[];selectedNode:string;onSelect:(id:string)=>void}){
const byId=useMemo(()=>new Map(definition.nodes.map(n=>[n.id,n])),[definition]);
return <><ambientLight intensity={1.6}/><directionalLight position={[4,6,5]} intensity={2}/><gridHelper args={[11,22,"#dce6f1","#edf2f8"]} position={[0,-1.3,0]}/>
{definition.edges.map((edge,index)=>{const a=byId.get(edge.from),b=byId.get(edge.to);if(!a||!b)return null;const inactive=failedNodes.includes(edge.from)||failedNodes.includes(edge.to);return <group key={edge.from+edge.to}><Line points={[a.position,b.position]} color={inactive?"#d5dce6":"#74a4e8"} lineWidth={inactive?1:2.3} dashed={inactive}/>{!inactive&&<Packet from={a.position} to={b.position} offset={index*.17}/>}</group>;})}
{definition.nodes.map(node=><Node key={node.id} data={node} failed={failedNodes.includes(node.id)} selected={selectedNode===node.id} onSelect={onSelect}/>)}
<OrbitControls enablePan={false} minDistance={7} maxDistance={15} minPolarAngle={.75} maxPolarAngle={1.75}/></>;
}
export default function ArchitectureScene(props:{definition:ArchitectureDefinition;failedNodes:string[];selectedNode:string;onSelect:(id:string)=>void}){
return <Canvas camera={{position:[0,4.7,10],fov:42}} dpr={[1,1.5]}><color attach="background" args={["#f8fbff"]}/><Content {...props}/></Canvas>;
}
