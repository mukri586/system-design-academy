"use client";

import { Canvas } from "@react-three/fiber";
import { OrbitControls, Line, Html } from "@react-three/drei";
import { useMemo, useState } from "react";
import { Activity, AlertTriangle, RotateCcw, Server, SlidersHorizontal } from "lucide-react";

type NodeProps = { position: [number, number, number]; color: string; label: string; sub: string; onClick: () => void; active?: boolean };

function SystemNode({ position, color, label, sub, onClick, active = true }: NodeProps) {
  return <group position={position} onClick={(event) => { event.stopPropagation(); onClick(); }}>
    <mesh><boxGeometry args={[1.25, 0.72, 0.72]} /><meshStandardMaterial color={active ? color : "#cbd5e1"} roughness={0.42} /></mesh>
    <mesh position={[0, 0, 0.38]}><boxGeometry args={[0.86, 0.34, 0.025]} /><meshStandardMaterial color="#f8fafc" emissive={active ? color : "#94a3b8"} emissiveIntensity={0.12} /></mesh>
    <Html position={[0, -0.65, 0]} center distanceFactor={9} style={{ color: "#334155", fontSize: "12px", fontWeight: 700, whiteSpace: "nowrap", pointerEvents: "none" }}>{label}<div style={{ fontSize: "10px", fontWeight: 500, color: "#64748b", textAlign: "center" }}>{sub}</div></Html>
  </group>;
}

function Scene({ failed, selected, setSelected }: { failed: number[]; selected: string; setSelected: (s: string) => void }) {
  const healthy = [0, 1, 2].filter((n) => !failed.includes(n));
  const routes = useMemo(() => [
    { a: [-3.2, 0, 0] as [number, number, number], b: [-1.4, 0, 0] as [number, number, number], color: "#60a5fa" },
    ...healthy.map((n) => ({ a: [-0.75, 0, 0] as [number, number, number], b: [0.7, 1.35 - n * 1.35, 0] as [number, number, number], color: "#34b3a0" })),
    { a: [1.4, 0, 0] as [number, number, number], b: [3.15, 0, 0] as [number, number, number], color: "#a78bfa" },
  ], [healthy]);
  return <>
    <ambientLight intensity={1.6} /><directionalLight position={[4, 6, 5]} intensity={2.1} />
    <gridHelper args={[10, 20, "#dbe5f0", "#edf2f7"]} position={[0, -1.05, 0]} />
    {routes.map((r, i) => <Line key={i} points={[r.a, r.b]} color={r.color} lineWidth={2.5} dashed={false} />)}
    <SystemNode position={[-3.2, 0, 0]} color="#93c5fd" label="Clients" sub="Incoming requests" onClick={() => setSelected("Clients")} />
    <SystemNode position={[-0.75, 0, 0]} color="#60a5fa" label="Load balancer" sub="Health-aware routing" onClick={() => setSelected("Load balancer")} />
    {[-1.35, 0, 1.35].map((y, i) => <SystemNode key={i} position={[0.75, y, 0]} color="#5cc9b5" label={`App server ${i + 1}`} sub={failed.includes(i) ? "Offline" : "Healthy"} active={!failed.includes(i)} onClick={() => setSelected(`App server ${i + 1}`)} />)}
    <SystemNode position={[3.15, 0, 0]} color="#c4b5fd" label="Database" sub="Persistent storage" onClick={() => setSelected("Database")} />
    <OrbitControls enablePan={false} minDistance={7} maxDistance={13} minPolarAngle={0.8} maxPolarAngle={1.7} />
  </>;
}

export default function LoadBalancerLab() {
  const [traffic, setTraffic] = useState(2400);
  const [failed, setFailed] = useState<number[]>([]);
  const [selected, setSelected] = useState("Load balancer");
  const healthy = 3 - failed.length;
  const perServer = healthy ? Math.ceil(traffic / healthy) : 0;
  const availability = healthy === 3 ? "All instances healthy" : healthy > 0 ? "Degraded capacity" : "Service unavailable";
  const detail: Record<string, string> = {
    Clients: "Many users or services generate requests. Traffic is measured here as incoming requests per second.",
    "Load balancer": "The load balancer checks instance health and routes requests only to healthy application servers. This simplified model uses even distribution.",
    "App server 1": "A stateless application instance processes requests. In production, instances may differ in capacity and can scale horizontally.",
    "App server 2": "A stateless application instance processes requests. In production, instances may differ in capacity and can scale horizontally.",
    "App server 3": "A stateless application instance processes requests. In production, instances may differ in capacity and can scale horizontally.",
    Database: "The database stores durable application state. It can become the next bottleneck as application capacity grows.",
  };
  const toggleFailure = (n: number) => setFailed((old) => old.includes(n) ? old.filter((x) => x !== n) : [...old, n]);
  return <div className="lab-shell">
    <div className="lab-toolbar"><div className="lab-toolbar-title"><span className="live-dot" /> LIVE ARCHITECTURE MODEL <span className="lab-hint">Drag to rotate · Scroll to zoom · Select a component</span></div><button className="reset-button" onClick={() => { setTraffic(2400); setFailed([]); setSelected("Load balancer"); }}><RotateCcw size={14} /> Reset lab</button></div>
    <div className="lab-main"><div className="scene-wrap"><Canvas camera={{ position: [0, 4.8, 9], fov: 42 }} dpr={[1, 1.5]}><color attach="background" args={["#f8fbff"]} /><Scene failed={failed} selected={selected} setSelected={setSelected} /></Canvas><div className="scene-legend"><span><i className="legend-blue" /> Request path</span><span><i className="legend-green" /> Healthy instance</span><span><i className="legend-grey" /> Offline instance</span></div></div>
      <aside className="lab-panel"><div className="panel-section"><div className="panel-label"><SlidersHorizontal size={14} /> TRAFFIC LOAD</div><div className="traffic-value">{traffic.toLocaleString()} <small>req/sec</small></div><input aria-label="Traffic load" type="range" min="300" max="12000" step="300" value={traffic} onChange={(e) => setTraffic(Number(e.target.value))} /><div className="range-labels"><span>300</span><span>12,000 req/sec</span></div></div>
        <div className="panel-section"><div className="panel-label"><Server size={14} /> SERVER HEALTH</div><div className="server-toggles">{[0, 1, 2].map((n) => <button key={n} className={failed.includes(n) ? "server-toggle offline" : "server-toggle"} onClick={() => toggleFailure(n)}><span className={failed.includes(n) ? "status-dot off" : "status-dot"} /> App {n + 1}<span>{failed.includes(n) ? "Offline" : "Healthy"}</span></button>)}</div></div>
        <div className="panel-section metrics"><div><span>Healthy servers</span><strong>{healthy}/3</strong></div><div><span>Load per healthy server*</span><strong>{healthy ? perServer.toLocaleString() : "—"}</strong></div><div><span>Service state</span><strong className={healthy === 0 ? "metric-danger" : healthy < 3 ? "metric-warn" : "metric-good"}>{availability}</strong></div></div>
        <div className="panel-note"><AlertTriangle size={14} /><span>*Assumes equal routing and identical server capacity. This preview does not model queueing, latency, autoscaling, or a database bottleneck.</span></div>
      </aside></div>
    <div className="component-inspector"><div className="inspector-icon"><Activity size={17} /></div><div><span>COMPONENT INSPECTOR · {selected.toUpperCase()}</span><p>{detail[selected] ?? "Select a component to inspect its role in the architecture."}</p></div></div>
  </div>;
}
