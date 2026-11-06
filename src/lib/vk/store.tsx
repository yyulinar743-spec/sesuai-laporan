import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { actorById, seedState, type Actor, type Result, DEFAULT_COLOR_CONFIG, type ColorConfig, type State } from "./engine";

const KEY = "verifikelapa-state-v1";
const ACTOR_KEY = "verifikelapa-actor-v1";

interface Ctx {
  state: State;
  ready: boolean;
  colorConfig: ColorConfig;
  setColorConfig: (c: ColorConfig) => void;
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
  const [colorConfig, setColorConfigRaw] = useState<ColorConfig>(DEFAULT_COLOR_CONFIG);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setStateRaw(JSON.parse(raw));
      const config = localStorage.getItem("vk-color-config");
      if (config) setColorConfigRaw(JSON.parse(config));
      const a = localStorage.getItem(ACTOR_KEY);
      if (a) setActorIdRaw(a);
    } catch {
      /* ignore */
    }
    setReady(true);
  }, []);

  const setState = useCallback((s: State) => {
    setStateRaw(s);
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* session memory remains available */ }
  }, []);

  const setActorId = (id: string) => {
    setActorIdRaw(id);
    try { localStorage.setItem(ACTOR_KEY, id); } catch { /* session memory remains available */ }
  };

  const setColorConfig = (c: ColorConfig) => { setColorConfigRaw(c); try { localStorage.setItem("vk-color-config", JSON.stringify(c)); } catch { /* session only */ } };
  const actor = actorById(actorId);

  const run = (fn: (s: State, a: Actor) => Result) => {
    const r = fn(state, actor);
    if (r.state !== state) setState(r.state);
    return r;
  };

  const reset = () => setState(seedState());

  return (
    <StoreCtx.Provider value={{ state, ready, colorConfig, setColorConfig, actor, setActorId, run, setState, reset }}>
      {children}
    </StoreCtx.Provider>
  );
}

export function useStore() {
  const c = useContext(StoreCtx);
  if (!c) throw new Error("useStore outside provider");
  return c;
}
