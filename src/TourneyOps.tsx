import { deleteDoc, doc, getDoc, setDoc } from "firebase/firestore";
import { grantMatchCoins, HISTORY_TTL_MS, recordAdminHistory, type ActorInfo } from "./coinRules";
import { db } from "./firebase";

export type PointRow = { slotNo: number; teamName: string; teamLogo?: string; posPts: number; kills: number };
export type Slot = { slotNo: number; teamName: string; teamLogo?: string; leader: string; walletKey: string; paidFee: number; players: string[]; auto: boolean; cancelRequested?: boolean; prizeWon?: number };
export type Tourney = { id: number; title: string; mode: string; fee: number; prize: string; maxSlots: number; time: string; roomId: string; roomPass: string; host: string; status?: "Open" | "Live" | "Completed"; completedAt?: number; expiresAt?: number; chatOpen?: boolean; settled?: boolean; pointRows?: PointRow[]; slots: Slot[] };

export const addBal = async (k: string, amt: number, note: string) => {
  if (!k || amt <= 0) return;
    const ref = doc(db, "wallets", k);
      const snap = await getDoc(ref);
        await setDoc(ref, { balance: (snap.exists() ? Number(snap.data().balance) || 0 : 0) + amt, lastNote: note }, { merge: true });
        };

        export const purgeExpiredCompletedTourneys = async (items: Tourney[]) => {
          const now = Date.now();
            for (const t of items) {
                if (t.status !== "Completed") continue;
                    const exp = Number(t.expiresAt || (t.completedAt ? t.completedAt + HISTORY_TTL_MS : 0));
                        if (exp > 0 && now >= exp) {
                              await deleteDoc(doc(db, "tournaments", String(t.id))).catch(() => {});
                                    await recordAdminHistory({ name: "AutoCleaner", role: "system" }, "AUTO_PURGE_7D", t.title, "Removed 7 days after completion (coins kept)");
                                        }
                                          }
                                          };

                                          export const reqCancelSlot = async (t: Tourney, slotNo: number, done: (m: string) => void) => {
                                            const slots = (t.slots || []).map((s) => (s.slotNo === slotNo ? { ...s, cancelRequested: true } : s));
                                              await setDoc(doc(db, "tournaments", String(t.id)), { slots }, { merge: true });
                                                done("Cancel request পাঠানো হয়েছে।");
                                                };

                                                export const refundOneSlot = async (t: Tourney, slotNo: number, done: (m: string) => void, actor?: ActorInfo) => {
                                                  const s = (t.slots || []).find((x) => x.slotNo === slotNo);
                                                    if (!s) return;
                                                      if (s.paidFee > 0) await addBal(s.walletKey, s.paidFee, `Refund: ${t.title}`);
                                                        const slots = (t.slots || []).filter((x) => x.slotNo !== slotNo).map((x, i) => ({ ...x, slotNo: i + 1 }));
                                                          await setDoc(doc(db, "tournaments", String(t.id)), { slots }, { merge: true });
                                                            if (actor) await recordAdminHistory(actor, "SLOT_REFUND", t.title, `Slot #${slotNo} (${s.teamName}) refunded ৳${s.paidFee}`);
                                                              done(`Slot #${slotNo} বাতিল ও ৳${s.paidFee} রিফান্ড হয়েছে।`);
                                                              };

                                                              export const cancelWholeMatch = async (t: Tourney, done: (m: string) => void, actor?: ActorInfo) => {
                                                                for (const s of t.slots || []) {
                                                                    if (s.paidFee > 0) await addBal(s.walletKey, s.paidFee, `Match cancelled: ${t.title}`);
                                                                        await setDoc(doc(db, "notifications", `${t.id}_${s.slotNo}`), { to: s.walletKey, text: `"${t.title}" match cancelled. আপনার payment (৳${s.paidFee}) refund করা হয়েছে।` });
                                                                          }
                                                                            await deleteDoc(doc(db, "tournaments", String(t.id)));
                                                                              if (actor) await recordAdminHistory(actor, "MATCH_CANCELLED", t.title, "Cancelled & refunded; 0 coins awarded");
                                                                                done("ম্যাচ ডিলিট ও সবার কাছে রিফান্ড নোটিফিকেশন পাঠানো হয়েছে (কোনো কয়েন দেওয়া হয়নি)।");
                                                                                };

                                                                                export const givePrizeToSlot = async (t: Tourney, slotNo: number, amt: number, done: (m: string) => void, actor?: ActorInfo) => {
                                                                                  const s = (t.slots || []).find((x) => x.slotNo === slotNo);
                                                                                    if (!s || amt <= 0) return done("সঠিক স্লট ও প্রাইজ অ্যামাউন্ট দিন।");
                                                                                      const now = Date.now();
                                                                                        await addBal(s.walletKey, amt, `Prize won: ${t.title}`);
                                                                                          await setDoc(doc(db, "notifications", `prize_${t.id}_${s.slotNo}_${now}`), {
                                                                                              to: s.walletKey,
                                                                                                  text: `অভিনন্দন! "${t.title}" টুর্নামেন্টে Slot #${s.slotNo} (${s.teamName}) এর জন্য ৳${amt} prize আপনার ওয়ালেটে যুক্ত হয়েছে।`,
                                                                                                    });
                                                                                                      const slots = (t.slots || []).map((x) => (x.slotNo === slotNo ? { ...x, prizeWon: (x.prizeWon || 0) + amt } : x));
                                                                                                        const updated: Tourney = { ...t, status: "Completed", completedAt: now, expiresAt: now + HISTORY_TTL_MS, slots };
                                                                                                          await setDoc(doc(db, "tournaments", String(t.id)), { slots, status: "Completed", completedAt: now, expiresAt: now + HISTORY_TTL_MS }, { merge: true });
                                                                                                            const g = await grantMatchCoins(updated, actor);
                                                                                                              if (actor) await recordAdminHistory(actor, "MATCH_COMPLETE_PRIZE", t.title, `Slot #${slotNo} ৳${amt} prize + ${g.coins} coins`);
                                                                                                                done(`#${s.slotNo} ${s.teamName}-কে ৳${amt} পাঠানো হয়েছে, ম্যাচ Completed হয়েছে ও +${g.coins} Coins দেওয়া হয়েছে।`);
                                                                                                                };

                                                                                                                export const markMatchCompleted = async (t: Tourney, done: (m: string) => void, actor?: ActorInfo) => {
                                                                                                                  const now = Date.now();
                                                                                                                    for (const s of t.slots || []) {
                                                                                                                        if (!s.prizeWon) {
                                                                                                                              await setDoc(doc(db, "notifications", `end_${t.id}_${s.slotNo}`), {
                                                                                                                                      to: s.walletKey,
                                                                                                                                              text: `"${t.title}" ম্যাচটি Completed হয়েছে। Entry fee (৳${s.paidFee}) match settlement অনুযায়ী রাখা হয়েছে।`,
                                                                                                                                                    });
                                                                                                                                                        }
                                                                                                                                                          }
                                                                                                                                                            const updated: Tourney = { ...t, status: "Completed", settled: true, completedAt: now, expiresAt: now + HISTORY_TTL_MS };
                                                                                                                                                              await setDoc(doc(db, "tournaments", String(t.id)), { status: "Completed", settled: true, completedAt: now, expiresAt: now + HISTORY_TTL_MS }, { merge: true });
                                                                                                                                                                const g = await grantMatchCoins(updated, actor);
                                                                                                                                                                  if (actor) await recordAdminHistory(actor, "MATCH_COMPLETED", t.title, `Completed by ${actor.name} • +${g.coins} Coins`);
                                                                                                                                                                    done(`ম্যাচ Completed হয়েছে; সাথে সাথে +${g.coins} Coins ক্রেডিট হয়েছে (৭ দিন পর হিস্ট্রি থেকে অটো-রিমুভ হবে)।`);
                                                                                                                                                                    };

                                                                                                                                                                    export const deleteCompletedMatch = async (t: Tourney, done: (m: string) => void, actor?: ActorInfo) => {
                                                                                                                                                                      await deleteDoc(doc(db, "tournaments", String(t.id)));
                                                                                                                                                                        if (actor) await recordAdminHistory(actor, "HISTORY_DELETE", t.title, "Manually deleted from history (coins untouched)");
                                                                                                                                                                          done(`"${t.title}" হিস্ট্রি থেকে ডিলিট করা হয়েছে (কয়েন অপরিবর্তিত আছে)।`);
                                                                                                                                                                          };

                                                                                                                                                                          export const savePointTable = async (tId: number, rows: PointRow[], done: (m: string) => void) => {
                                                                                                                                                                            await setDoc(doc(db, "tournaments", String(tId)), { pointRows: rows }, { merge: true });
                                                                                                                                                                              done("Point table আপডেট হয়েছে!");
                                                                                                                                                                              };

                                                                                                                                                                              export function NotifList({ items }: { items: { id: string; text: string }[] }) {
                                                                                                                                                                                return (
                                                                                                                                                                                    <>
                                                                                                                                                                                          {items.map((n) => (
                                                                                                                                                                                                  <div key={n.id} className="guide-card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6, fontSize: 12 }}>
                                                                                                                                                                                                            <span style={{ color: "#facc15" }}>{n.text}</span>
                                                                                                                                                                                                                      <button type="button" className="logout-btn" onClick={() => deleteDoc(doc(db, "notifications", n.id))}>OK</button>
                                                                                                                                                                                                                              </div>
                                                                                                                                                                                                                                    ))}
                                                                                                                                                                                                                                        </>
                                                                                                                                                                                                                                          );
                                                                                                                                                                                                                                          }