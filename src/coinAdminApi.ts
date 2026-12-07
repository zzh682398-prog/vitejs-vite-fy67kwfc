import { addDoc, collection, doc, runTransaction } from "firebase/firestore";
import { db } from "./firebase";
import { writeActivityHistory, type StaffRole } from "./modService";

const norm = (s?: string) => String(s || "").trim().toLowerCase();

export async function adjustUserCoinsWithHistory(params: {
  actor: { email: string; name: string; role: StaffRole };
    targetKey: string;
      targetName: string;
        deltaCoins: number;
          reason: string;
          }) {
            const wKey = norm(params.targetKey);
              const delta = Math.trunc(Number(params.deltaCoins) || 0);
                if (!wKey || delta === 0) throw new Error("Select user and valid non-zero coin amount");

                  const walletRef = doc(db, "coinWallets", wKey);
                    let prevCoins = 0;
                      let nextCoins = 0;

                        await runTransaction(db, async (tx) => {
                            const snap = await tx.get(walletRef);
                                prevCoins = snap.exists() ? Number(snap.data()?.coins) || 0 : 0;
                                    nextCoins = Math.max(0, prevCoins + delta);
                                        tx.set(walletRef, { coins: nextCoins, updatedAt: Date.now() }, { merge: true });
                                          });

                                            const at = Date.now();
                                              const actionType = delta > 0 ? "COIN_ADD" : "COIN_DEDUCT";
                                                const signLabel = `${delta > 0 ? "+" : ""}${delta} coins`;
                                                  const reasonText = params.reason.trim() || "Manual coin fix";
                                                    const detailText = `${signLabel} (${reasonText}) • ${prevCoins} -> ${nextCoins} coins`;

                                                      await Promise.all([
                                                          addDoc(collection(db, "coinAdjustHistory"), {
                                                                targetKey: wKey,
                                                                      targetName: params.targetName || wKey,
                                                                            deltaCoins: delta,
                                                                                  prevCoins,
                                                                                        nextCoins,
                                                                                              reason: reasonText,
                                                                                                    byName: params.actor.name,
                                                                                                          byEmail: norm(params.actor.email),
                                                                                                                byRole: params.actor.role,
                                                                                                                      at,
                                                                                                                          }),
                                                                                                                              writeActivityHistory(params.actor, "STAFF", actionType, `${params.targetName || wKey}: ${detailText}`),
                                                                                                                                ]);

                                                                                                                                  return { prevCoins, nextCoins };
                                                                                                                                  }