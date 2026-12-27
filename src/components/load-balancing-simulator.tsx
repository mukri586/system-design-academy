"use client";

import {useMemo, useState} from "react";
import dynamic from "next/dynamic";
import {Activity, AlertTriangle, ArrowLeftRight, ShieldCheck} from "lucide-react";

const RoutingScene = dynamic(() => import("@/components/load-balancing-scene"), {
  ssr: false,
  loading: () => <div className="lb3d-loading">Preparing the live 3D traffic model…</div>,
});

type ScaleMode = "vertical" | "horizontal";
type RoutingAlgorithm = "round-robin" | "weighted" | "least-connections" | "consistent-hash";

function consistentHashTarget(request: number, available: number[]) {\n  const ring = available.flatMap(server => Array.from({length: 16}, (_, vnode) => ({server, position: Math.imul(server * 16 + vnode + 1, 2654435761) >>> 0}))).sort((a, b) => a.position - b.position);\n  const key = Math.imul(request + 1, 2246822519) >>> 0;\n  return (ring.find(node => node.position >= key) ?? ring[0]).server;\n}\n\nconst algorithms: {id: RoutingAlgorithm; label: string; detail: string}[] = [
  {id: "round-robin", label: "Round robin", detail: "Cycles through healthy instances in order. Best when instances have similar capacity and requests have similar cost."},
  {id: "weighted", label: "Weighted", detail: "Sends a larger share to higher-capacity instances. Useful for mixed instance sizes and gradual canary rollouts."},
  {id: "least-connections", label: "Least connections", detail: "Chooses the instance with the lowest simulated active-request count. A real load balancer needs live connection or load signals, and protocol details can affect how useful that signal is."},
  {id: "consistent-hash", label: "Consistent hashing", detail: "Maps a stable request key onto a hash ring. When a node leaves, only keys that mapped to that node move to the next healthy node."},
];

export default function LoadBalancingSimulator() {
  const [scale, setScale] = useState<ScaleMode>("horizontal");
  const [algorithm, setAlgorithm] = useState<RoutingAlgorithm>("round-robin");
  const [unhealthy, setUnhealthy] = useState<number | null>(null);
  const [stateful, setStateful] = useState(false);
  const [traffic, setTraffic] = useState(80);
  const count = scale === "vertical" ? 1 : 4;
  const healthyCount = count - (unhealthy !== null && unhealthy < count ? 1 : 0);
  const capacity = scale === "vertical" ? 100 : 4 * 70;
  const distribution = useMemo(() => {
    const values = Array.from({length: count}, () => 0);
    const available = values.map((_, i) => i).filter(i => i !== unhealthy);
    if (!available.length) return values;
    for (let request = 0; request < traffic; request += 1) {
      let target = available[request % available.length];
      if (algorithm === "weighted") {
        const weights = available.map(i => i === 0 ? 2 : 1);
        const total = weights.reduce((a, b) => a + b, 0);
        let cursor = request % total;
        target = available[0];
        for (let i = 0; i < weights.length; i += 1) {
          cursor -= weights[i];
          if (cursor < 0) { target = available[i]; break; }
        }
      } else if (algorithm === "least-connections") {
        target = available.reduce((best, candidate) => values[candidate] < values[best] ? candidate : best, available[0]);
      } else if (algorithm === "consistent-hash") {
        target = consistentHashTarget(request, available);
      }
      values[target] += 1;
    }
    return values;
  }, [algorithm, count, traffic, unhealthy]);
  const activeAlgorithm = algorithms.find(item => item.id === algorithm)!;
  const overloaded = traffic > capacity || (healthyCount > 0 && distribution.some(value => value > 0 && value > (scale === "vertical" ? 100 : 70)));
  return (
    <section className="lb3d-simulator" aria-label="Interactive load balancing simulation">
      <div className="lb3d-topline"><span><Activity size={14}/> LIVE ROUTING SIMULATION</span><span className="lb3d-live">MODEL · NOT A LOAD TEST</span></div>
      <div className="lb3d-controls">
        <div className="lb3d-control-group"><label>Scaling strategy</label><div className="lb3d-segment">
          <button className={scale === "vertical" ? "active" : ""} onClick={() => {setScale("vertical"); setUnhealthy(null);}}>Vertical · scale up</button>
          <button className={scale === "horizontal" ? "active" : ""} onClick={() => {setScale("horizontal"); setUnhealthy(null);}}>Horizontal · scale out</button>
        </div></div>
        <div className="lb3d-control-group"><label>Routing algorithm</label><select value={algorithm} onChange={event => setAlgorithm(event.target.value as RoutingAlgorithm)}>
          {algorithms.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
        </select></div>
        <div className="lb3d-control-group"><label>Incoming requests · {traffic}</label><input type="range" min="10" max="180" step="10" value={traffic} onChange={event => setTraffic(Number(event.target.value))}/></div>
      </div>
      <div className="lb3d-scene-wrap"><RoutingScene scale={scale} unhealthy={unhealthy} distribution={distribution} stateful={stateful}/></div>
      <div className="lb3d-instance-row">
        {distribution.map((value, index) => <div className={unhealthy === index ? "lb3d-instance failed" : "lb3d-instance"} key={index}>
          <span>APP {index + 1}</span><strong>{value}</strong><small>{unhealthy === index ? "Unhealthy" : "requests routed"}</small>
          <button onClick={() => setUnhealthy(unhealthy === index ? null : index)}>{unhealthy === index ? "Restore" : "Fail instance"}</button>
        </div>)}
      </div>
      <div className="lb3d-metrics">
        <div><span>Healthy instances</span><strong>{healthyCount} / {count}</strong></div>
        <div><span>Illustrative capacity</span><strong>{capacity} units</strong></div>
        <div><span>Incoming load</span><strong>{traffic} requests</strong></div>
        <div><span>Routing state</span><strong className={overloaded ? "warning" : "healthy"}>{overloaded ? "Capacity pressure" : "Within model capacity"}</strong></div>
      </div>
      <div className="lb3d-explanation"><div><ShieldCheck size={16}/><div><b>{activeAlgorithm.label}</b><p>{activeAlgorithm.detail}</p></div></div>
        <div><ArrowLeftRight size={16}/><div><b>{stateful ? "Stateful · session affinity" : "Stateless · shared session state"}</b><p>{stateful ? "A returning user is pinned to an instance. If that instance fails, the session may be interrupted unless state is replicated or recoverable." : "Any healthy instance can handle the next request because session state lives in a shared store or portable token."}</p></div></div>
      </div>
      <label className="lb3d-state-toggle"><input type="checkbox" checked={stateful} onChange={event => setStateful(event.target.checked)}/> Demonstrate stateful session affinity</label>
      <p className="lb3d-disclaimer"><AlertTriangle size={12}/> Educational deterministic model. Capacity units and routing counts illustrate behavior; they are not production performance predictions.</p>
    </section>
  );
}
