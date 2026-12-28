export type PlaygroundKind="client"|"gateway"|"rate-limiter"|"service"|"cache"|"queue"|"worker"|"database"|"idempotency"|"circuit-breaker"|"auth"|"cdn"|"object-store";
export type PlaygroundNode={id:string;kind:PlaygroundKind;label:string;x:number;y:number;failed:boolean};
export type PlaygroundEdge={from:string;to:string};
export type PlaygroundInputs={traffic:number;quota:number;duplicateRate:number;cacheHit:number};
