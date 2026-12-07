import { collection, doc, getDocs, setDoc } from "firebase/firestore";
import { db } from "./firebase";
import type { ReqItem, Slot, Tourney } from "./tourneyTypes";

const tDoc = (id: number | string) => doc(db, "tournaments", String(id));
const wDoc = (key: string) => doc(db, "wallets", key.trim().toLowerCase());

export async function addWalletCoins(userKey: string, delta: number) {
  const snap = await getDocs(collection(db, "wallets"));
    let current = 0;
      snap.forEach((d) => {
          if (d.id.toLowerCase() === userKey.toLowerCase()) current = Number(d.data().balance ?? 0);
            });
              await setDoc(wDoc(userKey), { balance: current + delta, updatedAt: Date.now() }, { merge: true });
              }

              export async function joinTourneySlot(
                t: Tourney,
                  userKey: string,
                    leader: string,
                      teamName: string,
                        players: string[],
                          auto: boolean,
                            balance: number
                            ) {
                              const slots = t.slots || [];
                                if (slots.length >= t.maxSlots) throw new Error("স্লট ফুল হয়ে গেছে; Request Join দিন।");
                                  if (slots.some((s) => s.leader.toLowerCase() === leader.toLowerCase())) {
                                      throw new Error("আপনি ইতিমধ্যে স্লট জয়েন করেছেন।");
                                        }
                                          const fee = Number(t.fee || 0);
                                            if (fee > 0 && balance < fee) throw new Error(`ব্যালেন্স কম (প্রয়োজন ৳${fee})।`);

                                              if (fee > 0) await addWalletCoins(userKey, -fee);
                                                const nextSlot: Slot = {
                                                    slotNo: slots.length + 1,
                                                        teamName,
                                                            leader,
                                                                players,
                                                                    auto,
                                                                        feePaid: fee,
                                                                            checkedIn: false,
                                                                              };
                                                                                await setDoc(tDoc(t.id), { slots: [...slots, nextSlot] }, { merge: true });
                                                                                }

                                                                                export async function pushWaitlistRequest(
                                                                                  t: Tourney,
                                                                                    userKey: string,
                                                                                      leader: string,
                                                                                        teamName: string,
                                                                                          players: string[],
                                                                                            auto: boolean
                                                                                            ) {
                                                                                              const list = t.joinRequests || [];
                                                                                                if (list.some((r) => r.leader.toLowerCase() === leader.toLowerCase())) {
                                                                                                    throw new Error("আপনার Join Request ইতিমধ্যে পেন্ডিং আছে।");
                                                                                                      }
                                                                                                        const req: ReqItem = {
                                                                                                            id: `${userKey}-${Date.now()}`,
                                                                                                                teamName,
                                                                                                                    leader,
                                                                                                                        players,
                                                                                                                            auto,
                                                                                                                                feePaid: Number(t.fee || 0),
                                                                                                                                  };
                                                                                                                                    await setDoc(tDoc(t.id), { joinRequests: [...list, req] }, { merge: true });
                                                                                                                                    }

                                                                                                                                    export async function setSlotCheckedIn(t: Tourney, slotNo: number, leader: string) {
                                                                                                                                      const slots = (t.slots || []).map((s) =>
                                                                                                                                          s.slotNo === slotNo && s.leader.toLowerCase() === leader.toLowerCase()
                                                                                                                                                ? { ...s, checkedIn: true }
                                                                                                                                                      : s
                                                                                                                                                        );
                                                                                                                                                          await setDoc(tDoc(t.id), { slots }, { merge: true });
                                                                                                                                                          }

                                                                                                                                                          export async function pushCancelRequest(t: Tourney, userKey: string, slot: Slot) {
                                                                                                                                                            const list = t.cancelRequests || [];
                                                                                                                                                              if (list.some((r) => r.leader.toLowerCase() === slot.leader.toLowerCase())) {
                                                                                                                                                                  throw new Error("Cancel Request ইতিমধ্যে পাঠানো হয়েছে।");
                                                                                                                                                                    }
                                                                                                                                                                      const req: ReqItem = {
                                                                                                                                                                          id: `${userKey}-${Date.now()}`,
                                                                                                                                                                              teamName: slot.teamName,
                                                                                                                                                                                  leader: slot.leader,
                                                                                                                                                                                      players: slot.players,
                                                                                                                                                                                          auto: slot.auto,
                                                                                                                                                                                              feePaid: Number(slot.feePaid ?? t.fee ?? 0),
                                                                                                                                                                                                };
                                                                                                                                                                                                  await setDoc(tDoc(t.id), { cancelRequests: [...list, req] }, { merge: true });
                                                                                                                                                                                                  }

                                                                                                                                                                                                  export const removeJoinRequest = (t: Tourney, reqId: string) =>
                                                                                                                                                                                                    setDoc(tDoc(t.id), { joinRequests: (t.joinRequests || []).filter((r) => r.id !== reqId) }, { merge: true });

                                                                                                                                                                                                    export const removeCancelRequest = (t: Tourney, reqId: string) =>
                                                                                                                                                                                                      setDoc(tDoc(t.id), { cancelRequests: (t.cancelRequests || []).filter((r) => r.id !== reqId) }, { merge: true });

                                                                                                                                                                                                      export async function approveCancelRequest(t: Tourney, req: ReqItem) {
                                                                                                                                                                                                        const slots = (t.slots || [])
                                                                                                                                                                                                            .filter((s) => s.leader.toLowerCase() !== req.leader.toLowerCase())
                                                                                                                                                                                                                .map((s, i) => ({ ...s, slotNo: i + 1 }));
                                                                                                                                                                                                                  const cancelRequests = (t.cancelRequests || []).filter((r) => r.id !== req.id);
                                                                                                                                                                                                                    if (req.feePaid > 0) await addWalletCoins(req.leader, Number(req.feePaid));
                                                                                                                                                                                                                      await setDoc(tDoc(t.id), { slots, cancelRequests }, { merge: true });
                                                                                                                                                                                                                      }

                                                                                                                                                                                                                      export async function approveWaitlistRequest(t: Tourney, req: ReqItem) {
                                                                                                                                                                                                                        const slots = t.slots || [];
                                                                                                                                                                                                                          if (slots.length >= t.maxSlots) throw new Error("কোনো স্লট খালি নেই।");
                                                                                                                                                                                                                            const nextSlot: Slot = {
                                                                                                                                                                                                                                slotNo: slots.length + 1,
                                                                                                                                                                                                                                    teamName: req.teamName,
                                                                                                                                                                                                                                        leader: req.leader,
                                                                                                                                                                                                                                            players: req.players,
                                                                                                                                                                                                                                                auto: req.auto,
                                                                                                                                                                                                                                                    feePaid: Number(req.feePaid || 0),
                                                                                                                                                                                                                                                        checkedIn: false,
                                                                                                                                                                                                                                                          };
                                                                                                                                                                                                                                                            const joinRequests = (t.joinRequests || []).filter((r) => r.id !== req.id);
                                                                                                                                                                                                                                                              await setDoc(tDoc(t.id), { slots: [...slots, nextSlot], joinRequests }, { merge: true });
                                                                                                                                                                                                                                                              }