import { doc, getDoc, onSnapshot, setDoc } from "firebase/firestore";
import { db } from "./firebase";

export const loadUserDoc = async <T,>(email: string, fallback: T): Promise<T> => {
  const snap = await getDoc(doc(db, "users", email.toLowerCase()));
    return snap.exists() ? ({ ...fallback, ...snap.data() } as T) : fallback;
    };

    export const saveUserDoc = (email: string, data: Record<string, unknown>) =>
      setDoc(doc(db, "users", email.toLowerCase()), data, { merge: true }).catch(() => {});

      export const watchCol = <T,>(colName: string, onData: (rows: T[]) => void) =>
        onSnapshot(collectionRef(colName), (snap) => {
            onData(snap.docs.map((d) => ({ id: d.id, ...d.data() } as T)));
              });

              import { collection } from "firebase/firestore";
              const collectionRef = (name: string) => collection(db, name);