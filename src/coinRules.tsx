import { addDoc, collection, doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "./firebase";
import type { Tourney } from "./TourneyOps";

export const COINS_PER_TAKA = 3;
export const HISTORY_TTL_MS = 7 * 24 * 60 * 60 * 1000;
export type ActorInfo = { name: string; email?: string; role?: string };

export const calcCoinsFromFee = (paidFee: number) =>
  Math.max(0, Math.floor((Number(paidFee) || 0) * COINS_PER_TAKA));

  export const formatCoins = (n: number) =>
    n >= 1_000_000 ? `${(n / 1_000_000).toFixed(2)}M` : `${Math.floor(n).toLocaleString()}`;

    export async function recordAdminHistory(actor: ActorInfo, eventType: string, tourneyTitle: string, detail: string) {
      const at = Date.now();
        const payload = {
            eventType,
                tourneyTitle,
                    prizePool: detail,
                        byName: actor.name || "System",
                            byEmail: String(actor.email || "").trim().toLowerCase(),
                                byRole: actor.role || "staff",
                                    at,
                                      };
                                        await addDoc(collection(db, "tourneyHistory"), payload).catch(() => {});
                                          await addDoc(collection(db, "walletLogs"), { actor: `${payload.byName} (${payload.byRole})`, action: eventType, detail: `${tourneyTitle}: ${detail}`, at }).catch(() => {});
                                          }

                                          export async function grantMatchCoins(t: Tourney, actor?: ActorInfo): Promise<{ coins: number; slotsCount: number }> {
                                            let totalCoins = 0;
                                              let slotsCount = 0;
                                                for (const s of t.slots || []) {
                                                    const coins = calcCoinsFromFee(s.paidFee);
                                                        if (coins <= 0 || !s.walletKey) continue;
                                                            const key = String(s.walletKey).trim().toLowerCase();
                                                                const lockRef = doc(db, "coinGrants", `${t.id}_${s.slotNo}`);
                                                                    if ((await getDoc(lockRef)).exists()) continue;

                                                                        const wRef = doc(db, "coinWallets", key);
                                                                            const wSnap = await getDoc(wRef);
                                                                                const cur = wSnap.exists() ? Number(wSnap.data().coins) || 0 : 0;
                                                                                    await setDoc(wRef, { coins: cur + coins, user: s.leader || key, updatedAt: Date.now() }, { merge: true });
                                                                                        await setDoc(lockRef, { tourneyId: t.id, slotNo: s.slotNo, walletKey: key, coins, grantedBy: actor?.name || "admin", at: Date.now() });
                                                                                            await setDoc(doc(db, "notifications", `coin_${t.id}_${s.slotNo}_${Date.now()}`), {
                                                                                                  to: key,
                                                                                                        text: `"${t.title}" ম্যাচ Completed! Slot #${s.slotNo} এর জন্য +${coins} Coins যুক্ত হয়েছে।`,
                                                                                                            });
                                                                                                                totalCoins += coins;
                                                                                                                    slotsCount += 1;
                                                                                                                      }
                                                                                                                        if (actor && totalCoins > 0) {
                                                                                                                            await recordAdminHistory(actor, "COIN_GRANT", t.title, `+${totalCoins} Coins across ${slotsCount} slot(s)`);
                                                                                                                              }
                                                                                                                                return { coins: totalCoins, slotsCount };
                                                                                                                                }