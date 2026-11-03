import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { actorById, seedState, type Actor, type Result, type State } from "./engine";

const KEY = "verifikelapa-state-v1";
const ACTOR_KEY = "verifikelapa-actor-v1";

interface Ctx {
  state: State;
  ready: boolean;
  actor: Actor;
  setActorId: (id: string) => void;
  run: (fn: (s: State, a: Actor) => Result) => Result;
  setState: (s: State) => void;
  reset: () => void;
}

const StoreCtx = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setStateRaw] = useState<State>(() => seedState());
  const [actorId, setActorIdRaw] = useState("P-001");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setStateRaw(JSON.parse(raw));
      const a = localStorage.getItem(ACTOR_KEY);
      if (a) setActorIdRaw(a);
    } catch {
      /* ignore */
    }
    setReady(true);
  }, []);

  const setState = useCallback((s: State) => {
    setStateRaw(s);
    localStorage.setItem(KEY, JSON.stringify(s));
  }, []);

  const setActorId = (id: string) => {
    setActorIdRaw(id);
    localStorage.setItem(ACTOR_KEY, id);
  };

  const actor = actorById(actorId);

  const run = (fn: (s: State, a: Actor) => Result) => {
    const r = fn(state, actor);
    if (r.state !== state) setState(r.state);
    return r;
  };

  const reset = () => setState(seedState());

  return (
    <StoreCtx.Provider value={{ state, ready, actor, setActorId, run, setState, reset }}>
      {children}
    </StoreCtx.Provider>
  );
}

export function useStore() {
  const c = useContext(StoreCtx);
  if (!c) throw new Error("useStore outside provider");
  return c;
}
