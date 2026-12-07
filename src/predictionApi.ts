import { collection, deleteDoc, doc, getDocs, runTransaction, serverTimestamp, setDoc } from "firebase/firestore";
import { db } from "./firebase";

export type Side = "side1" | "side2";
export type PollSlot = "poll_1" | "poll_2" | "poll_3";
export const POLL_SLOTS: PollSlot[] = ["poll_1", "poll_2", "poll_3"];
export const CLOSED_POLL_TTL_MS = 120_000; // 2 minutes after win or cancel before auto-removing

export interface Poll {
  id: PollSlot; active?: boolean; title: string; opt1: string; opt2: string;
    p1: number; p2: number; endsAt: number; status: "open" | "settled" | "cancelled";
      winner?: Side; closedAtMs?: number;
      }

      export interface HistoryItem {
        id: string; pollId: PollSlot; pollTitle: string; side: Side; optionLabel: string;
          amount: number; status: "PENDING" | "WON" | "LOST" | "REFUNDED"; payout?: number; time: number;
          }

          const pollDoc = (id: PollSlot) => doc(db, "predictions", id);

          export const calcPool = (p1: number, p2: number) => {
            const total = p1 + p2;
              const dist = total * 0.8;
                const pct1 = total > 0 ? Math.round((p1 / total) * 100) : 50;
                  return { total, pct1, pct2: total > 0 ? 100 - pct1 : 50, m1: p1 > 0 ? dist / p1 : 0, m2: p2 > 0 ? dist / p2 : 0 };
                  };

                  export async function savePoll(id: PollSlot, title: string, opt1: string, opt2: string, sec: number, reset: boolean) {
                    const safeSec = Math.max(10, Math.floor(Number(sec) || 120));
                      const data: Partial<Poll> = {
                          id, active: true, title: title.trim() || "MATCH PREDICTION",
                              opt1: opt1.trim() || "YES", opt2: opt2.trim() || "NO",
                                  endsAt: Date.now() + safeSec * 1000, status: "open",
                                    };
                                      if (reset) { data.p1 = 0; data.p2 = 0; delete data.winner; delete data.closedAtMs; }
                                        await setDoc(pollDoc(id), data, { merge: true });
                                        }

                                        export async function placePick(id: PollSlot, wKey: string, side: Side, amt: number): Promise<string> {
                                          if (!wKey) return "Login required";
                                            const cleanAmt = Math.floor(Number(amt) || 0);
                                              if (cleanAmt <= 0) return "Enter valid coin amount";

                                                const pRef = pollDoc(id);
                                                  const wRef = doc(db, "coinWallets", wKey);
                                                    const eRef = doc(db, "predictions", id, "entries", wKey);
                                                      const ts = Date.now();
                                                        const hRef = doc(db, "coinWallets", wKey, "predictionHistory", `${id}_${ts}`);
                                                          let msg = "Pick placed!";

                                                            await runTransaction(db, async (tx) => {
                                                                const [pSnap, wSnap, eSnap] = await Promise.all([tx.get(pRef), tx.get(wRef), tx.get(eRef)]);
                                                                    const poll = pSnap.data() as Poll | undefined;
                                                                        const coins = Number(wSnap.data()?.coins || 0);
                                                                            if (!poll || poll.active === false || poll.status !== "open" || Date.now() >= poll.endsAt) { msg = "Prediction closed"; return; }
                                                                                if (coins < cleanAmt) { msg = "Insufficient coins"; return; }
                                                                                    const prev = eSnap.data() || { side1: 0, side2: 0 };
                                                                                        tx.set(wRef, { coins: coins - cleanAmt }, { merge: true });
                                                                                            tx.update(pRef, { p1: side === "side1" ? poll.p1 + cleanAmt : poll.p1, p2: side === "side2" ? poll.p2 + cleanAmt : poll.p2 });
                                                                                                tx.set(eRef, { side1: side === "side1" ? prev.side1 + cleanAmt : prev.side1, side2: side === "side2" ? prev.side2 + cleanAmt : prev.side2 });
                                                                                                    tx.set(hRef, {
                                                                                                          id: `${id}_${ts}`, pollId: id, pollTitle: poll.title, side,
                                                                                                                optionLabel: side === "side1" ? poll.opt1 : poll.opt2, amount: cleanAmt, status: "PENDING", time: ts,
                                                                                                                    } satisfies HistoryItem);
                                                                                                                      });
                                                                                                                        return msg;
                                                                                                                        }

                                                                                                                        export async function settlePoll(id: PollSlot, winner: Side): Promise<string> {
                                                                                                                          const pRef = pollDoc(id);
                                                                                                                            const entries = await getDocs(collection(db, "predictions", id, "entries"));
                                                                                                                              const closedAtMs = Date.now();
                                                                                                                                let settled = false;

                                                                                                                                  await runTransaction(db, async (tx) => {
                                                                                                                                      const poll = (await tx.get(pRef)).data() as Poll | undefined;
                                                                                                                                          if (!poll || poll.status === "settled" || poll.status === "cancelled") return;
                                                                                                                                              const { m1, m2 } = calcPool(poll.p1, poll.p2);
                                                                                                                                                  const mult = winner === "side1" ? m1 : m2;
                                                                                                                                                      for (const d of entries.docs) {
                                                                                                                                                            const stake = Number(d.data()[winner] || 0);
                                                                                                                                                                  const payout = stake > 0 && mult > 0 ? Math.floor(stake * mult) : 0;
                                                                                                                                                                        if (payout > 0) {
                                                                                                                                                                                const wRef = doc(db, "coinWallets", d.id);
                                                                                                                                                                                        const curCoins = Number((await tx.get(wRef)).data()?.coins || 0);
                                                                                                                                                                                                tx.set(wRef, { coins: curCoins + payout }, { merge: true });
                                                                                                                                                                                                      }
                                                                                                                                                                                                            const hSnap = await getDocs(collection(db, "coinWallets", d.id, "predictionHistory"));
                                                                                                                                                                                                                  hSnap.docs.filter((h) => h.data().pollId === id && h.data().status === "PENDING").forEach((h) => {
                                                                                                                                                                                                                          const won = h.data().side === winner;
                                                                                                                                                                                                                                  tx.update(h.ref, { status: won ? "WON" : "LOST", payout: won ? Math.floor(Number(h.data().amount || 0) * mult) : 0 });
                                                                                                                                                                                                                                        });
                                                                                                                                                                                                                                            }
                                                                                                                                                                                                                                                tx.update(pRef, { status: "settled", winner, closedAtMs, settledAt: serverTimestamp() });
                                                                                                                                                                                                                                                    settled = true;
                                                                                                                                                                                                                                                      });
                                                                                                                                                                                                                                                        return settled ? "Poll won & settled! Auto-clears in 2m." : "Already closed";
                                                                                                                                                                                                                                                        }

                                                                                                                                                                                                                                                        export async function cancelPollAndRefund(id: PollSlot): Promise<string> {
                                                                                                                                                                                                                                                          const pRef = pollDoc(id);
                                                                                                                                                                                                                                                            const entries = await getDocs(collection(db, "predictions", id, "entries"));
                                                                                                                                                                                                                                                              const closedAtMs = Date.now();
                                                                                                                                                                                                                                                                let refunded = false;

                                                                                                                                                                                                                                                                  await runTransaction(db, async (tx) => {
                                                                                                                                                                                                                                                                      const poll = (await tx.get(pRef)).data() as Poll | undefined;
                                                                                                                                                                                                                                                                          if (!poll || poll.status === "settled" || poll.status === "cancelled") return;
                                                                                                                                                                                                                                                                              for (const d of entries.docs) {
                                                                                                                                                                                                                                                                                    const totalStake = Number(d.data().side1 || 0) + Number(d.data().side2 || 0);
                                                                                                                                                                                                                                                                                          if (totalStake > 0) {
                                                                                                                                                                                                                                                                                                  const wRef = doc(db, "coinWallets", d.id);
                                                                                                                                                                                                                                                                                                          const curCoins = Number((await tx.get(wRef)).data()?.coins || 0);
                                                                                                                                                                                                                                                                                                                  tx.set(wRef, { coins: curCoins + totalStake }, { merge: true });
                                                                                                                                                                                                                                                                                                                        }
                                                                                                                                                                                                                                                                                                                              const hSnap = await getDocs(collection(db, "coinWallets", d.id, "predictionHistory"));
                                                                                                                                                                                                                                                                                                                                    hSnap.docs.filter((h) => h.data().pollId === id && h.data().status === "PENDING").forEach((h) => {
                                                                                                                                                                                                                                                                                                                                            tx.update(h.ref, { status: "REFUNDED", payout: Number(h.data().amount || 0) });
                                                                                                                                                                                                                                                                                                                                                  });
                                                                                                                                                                                                                                                                                                                                                      }
                                                                                                                                                                                                                                                                                                                                                          tx.update(pRef, { status: "cancelled", p1: 0, p2: 0, closedAtMs, cancelledAt: serverTimestamp() });
                                                                                                                                                                                                                                                                                                                                                              refunded = true;
                                                                                                                                                                                                                                                                                                                                                                });
                                                                                                                                                                                                                                                                                                                                                                  return refunded ? "Poll cancelled & refunded! Auto-clears in 2m." : "Already closed";
                                                                                                                                                                                                                                                                                                                                                                  }

                                                                                                                                                                                                                                                                                                                                                                  export async function deletePollNow(id: PollSlot): Promise<string> {
                                                                                                                                                                                                                                                                                                                                                                    await deleteDoc(pollDoc(id));
                                                                                                                                                                                                                                                                                                                                                                      return `${id.toUpperCase()} deleted.`;
                                                                                                                                                                                                                                                                                                                                                                      }