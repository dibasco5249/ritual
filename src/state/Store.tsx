import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  useCallback,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { State } from "../domain/types";
import { Action, initialState, reducer } from "../domain/state";
import { stateSchema, fragranceSchema } from "../domain/validation";
import { catalog } from "../data/catalog";
import { supabase } from "../services/supabase";
import { Screen, Txt, Button, Field } from "../components/ui";
import { cancelNotifications, exportData } from "../services/integrations";
import { ActivityIndicator, View, Text } from "react-native";
const Context = createContext<null | {
  state: State;
  dispatch: (a: Action) => void;
  all: typeof catalog;
  error: string;
  userId: string | null;
  sync: () => Promise<void>;
  reloadCloud: () => Promise<void>;
  signOut: () => Promise<void>;
  deleteAccount: () => Promise<void>;
  clearError: () => void;
}>(null);
export function Store({ children }: { children: React.ReactNode }) {
  const [remoteCatalog, setRemoteCatalog] = useState<typeof catalog>([]);
  const [state, setState] = useState<State>(initialState);
  const stateRef = useRef(state);
  const [ready, setReady] = useState(false);
  const [recovery, setRecovery] = useState<string | null>(null);
  const [resetText, setResetText] = useState("");
  const persistenceAllowed = useRef(true);
  const [error, setError] = useState("");
  const [userId, setUserId] = useState<string | null>(null);
  const revision = useRef(0);
  const storageKey = useRef("accord:guest:v1");
  const serial = useRef(Promise.resolve());
  const syncing = useRef(false);
  const replace = useCallback((s: State) => {
    stateRef.current = s;
    setState(s);
  }, []);
  useEffect(() => {
    let active = true;
    async function load(id: string | null) {
      setReady(false);
      setRecovery(null);
      persistenceAllowed.current = true;
      await serial.current;
      storageKey.current = `accord:${id || "guest"}:v1`;
      revision.current = 0;
      setUserId(id);
      setRemoteCatalog([]);
      try {
        const saved = await AsyncStorage.getItem(storageKey.current);
        let next = initialState();
        if (saved) {
          const parsed = JSON.parse(saved);
          if (
            parsed.state?.version !== 1 ||
            !Array.isArray(parsed.state.owned) ||
            !Array.isArray(parsed.state.wears)
          )
            throw Error(
              "Saved data needs recovery. Use export before clearing app storage.",
            );
          next = stateSchema.parse(parsed.state);
          revision.current = parsed.revision || 0;
        }
        if (active) replace(next);
      } catch {
        persistenceAllowed.current = false;
        replace(initialState());
        setRecovery(
          (await AsyncStorage.getItem(storageKey.current).catch(() => null)) ||
            "Unreadable device storage",
        );
        setError(
          "Your saved data could not be opened safely. Export a recovery copy before resetting.",
        );
      } finally {
        if (active) setReady(true);
      }
    }
    let loaded: string | null | undefined = undefined;
    let chain = Promise.resolve();
    const enqueue = (id: string | null) => {
      if (loaded === id) return;
      loaded = id;
      chain = chain.then(() => load(id));
    };
    if (supabase) {
      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange((_event, session) =>
        enqueue(session?.user.id || null),
      );
      void supabase.auth
        .getSession()
        .then(({ data }) => enqueue(data.session?.user.id || null));
      return () => {
        active = false;
        subscription.unsubscribe();
      };
    } else enqueue(null);
    return () => {
      active = false;
    };
  }, [replace]);
  useEffect(() => {
    if (!ready || !persistenceAllowed.current) return;
    const key = storageKey.current;
    const body = JSON.stringify({ state, revision: revision.current });
    serial.current = serial.current
      .then(() => AsyncStorage.setItem(key, body))
      .catch(() =>
        setError(
          "Could not save to this device. Export your data before closing.",
        ),
      );
  }, [state, ready]);
  useEffect(() => {
    if (!supabase || !userId) return;
    let active = true;
    void supabase
      .from("fragrances")
      .select("metadata")
      .eq("approved", true)
      .limit(1000)
      .then(({ data, error: e }) => {
        if (e || !active) return;
        setRemoteCatalog(
          (data || []).flatMap((p) => {
            const result = fragranceSchema.safeParse(p.metadata);
            return result.success ? [result.data] : [];
          }),
        );
      });
    return () => {
      active = false;
    };
  }, [userId]);
  const dispatch = (a: Action) => replace(reducer(stateRef.current, a));
  const sync = async () => {
    if (!supabase || !userId) throw Error("Sign in to back up your wardrobe.");
    if (stateRef.current.demo)
      throw Error(
        "Demo data stays on this device. Start fresh before syncing.",
      );
    if (syncing.current) return;
    syncing.current = true;
    try {
      const snapshot = stateRef.current;
      const accountKey = storageKey.current;
      const { data, error: e } = await supabase.rpc("save_state", {
        payload: snapshot,
        expected_revision: revision.current,
      });
      if (e)
        throw Error(
          e.message.includes("conflict")
            ? "Another device has a newer backup. Export your local data, then load the cloud version."
            : e.message,
        );
      if (storageKey.current !== accountKey) return;
      revision.current = data;
      await serial.current;
      if (storageKey.current !== accountKey) return;
      await AsyncStorage.setItem(
        accountKey,
        JSON.stringify({ state: stateRef.current, revision: data }),
      );
    } finally {
      syncing.current = false;
    }
  };
  const reloadCloud = async () => {
    if (!supabase || !userId) throw Error("Sign in first.");
    const accountKey = storageKey.current;
    const { data, error: e } = await supabase
      .from("app_states")
      .select("payload,revision")
      .eq("user_id", userId)
      .maybeSingle();
    if (e) throw e;
    if (storageKey.current !== accountKey) return;
    if (data) {
      const restored = stateSchema.parse(data.payload);
      revision.current = data.revision;
      replace(restored);
    } else throw Error("No cloud backup exists yet. Save one first.");
  };
  const signOut = async () => {
    if (!supabase) return;
    await serial.current;
    await cancelNotifications();
    const { error: e } = await supabase.auth.signOut();
    if (e) throw e;
  };
  const deleteAccount = async () => {
    if (supabase && userId) {
      const { error: e } = await supabase.functions.invoke("delete-account", {
        body: { confirm: true },
      });
      if (e)
        throw Error(
          "Account deletion failed. Your local data has been kept. Retry when online.",
        );
    }
    await cancelNotifications();
    await serial.current;
    await AsyncStorage.removeItem(storageKey.current);
    replace(initialState());
    if (supabase && userId) await supabase.auth.signOut({ scope: "local" });
  };
  if (recovery !== null)
    return (
      <Screen title="Let’s protect your data.">
        <Txt>{error}</Txt>
        <Button
          title="Export recovery copy"
          onPress={() =>
            void exportData({ raw: recovery }).catch((e) => setError(String(e)))
          }
        />
        <Field
          label="Type RESET to erase unreadable local data"
          value={resetText}
          onChangeText={setResetText}
        />
        <Button
          title="Reset this device profile"
          disabled={resetText !== "RESET"}
          onPress={() => {
            persistenceAllowed.current = true;
            setRecovery(null);
            setError("");
            setResetText("");
            replace(initialState());
          }}
        />
      </Screen>
    );
  if (!ready)
    return (
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#f6f3ec",
        }}
      >
        <ActivityIndicator color="#703c4b" />
        <Text style={{ marginTop: 16 }}>Opening your wardrobe…</Text>
      </View>
    );
  return (
    <Context.Provider
      value={{
        state,
        dispatch,
        all: [
          ...new Map(
            [...catalog, ...remoteCatalog, ...state.customCatalog].map((p) => [
              p.id,
              p,
            ]),
          ).values(),
        ],
        error,
        userId,
        sync,
        reloadCloud,
        signOut,
        deleteAccount,
        clearError: () => setError(""),
      }}
    >
      {children}
    </Context.Provider>
  );
}
export function useStore() {
  const v = useContext(Context);
  if (!v) throw Error("Store missing");
  return v;
}
