import { collection, doc, getDocs, setDoc } from "firebase/firestore";
import { db } from "./firebase";

export type ReqItem = {
  id: string;
    teamName: string;
      leader: string;
        players: string[];
          auto: boolean;
            feePaid: number;
            };

            export type SlotItem = {
              slotNo: number;
                teamName: string;
                  leader: string;
                    players: string[];
                      auto: boolean;
                        feePaid?: number;
                          checkedIn?: boolean;
                          };

                          export type FilterType = "all" | "free" | "solo_duo" | "squad";

                          export interface TourneyData {
                            id: number;
                              title: string;
                                mode: string;
                                  fee: number;
                                    prize: string;
                                      maxSlots: number;
                                        time: string;
                                          roomId: string;
                                            roomPass: string;
                                              host: string;
                                                slots: SlotItem[];
                                                  cancelRequests?: ReqItem[];
                                                    joinRequests?: ReqItem[];
                                                    }

                                                    const tRef = (id: number) => doc(db, "tournaments", String(id));

                                                    export async function refundPlayerFee(leaderName: string, amount: number) {
                                                      if (amount <= 0) return;
                                                        const target = leaderName.trim().toLowerCase();
                                                          const snap = await getDocs(collection(db, "wallets"));
                                                            let current = 0;
                                                              let docId = target;
                                                                snap.forEach((d) => {
                                                                    const data = d.data() as { balance?: number; user?: string };
                                                                        if (d.id.toLowerCase() === target || (data.user || "").toLowerCase() === target) {
                                                                              docId = d.id;
                                                                                    current = Number(data.balance ?? 0);
                                                                                        }
                                                                                          });
                                                                                            await setDoc(doc(db, "wallets", docId), { balance: current + amount }, { merge: true });
                                                                                            }

                                                                                            export async function markSlotReady(t: TourneyData, slotNo: number, userName: string) {
                                                                                              const slots = (t.slots || []).map((s) =>
                                                                                                  s.slotNo === slotNo && s.leader.toLowerCase() === userName.toLowerCase()
                                                                                                        ? { ...s, checkedIn: true }
                                                                                                              : s
                                                                                                                );
                                                                                                                  await setDoc(tRef(t.id), { slots }, { merge: true });
                                                                                                                  }

                                                                                                                  export async function addJoinRequest(
                                                                                                                    t: TourneyData,
                                                                                                                      userName: string,
                                                                                                                        teamName: string,
                                                                                                                          players: string[],
                                                                                                                            auto: boolean
                                                                                                                            ) {
                                                                                                                              const list = t.joinRequests || [];
                                                                                                                                if (list.some((r) => r.leader.toLowerCase() === userName.toLowerCase())) {
                                                                                                                                    throw new Error("আপনার Join Request ইতিমধ্যে পেন্ডিং আছে!");
                                                                                                                                      }
                                                                                                                                        const req: ReqItem = {
                                                                                                                                            id: `${userName.toLowerCase()}-${Date.now()}`,
                                                                                                                                                teamName,
                                                                                                                                                    leader: userName,
                                                                                                                                                        players,
                                                                                                                                                            auto,
                                                                                                                                                                feePaid: Number(t.fee || 0),
                                                                                                                                                                  };
                                                                                                                                                                    await setDoc(tRef(t.id), { joinRequests: [...list, req] }, { merge: true });
                                                                                                                                                                    }

                                                                                                                                                                    export async function addCancelRequest(t: TourneyData, slot: SlotItem) {
                                                                                                                                                                      const list = t.cancelRequests || [];
                                                                                                                                                                        if (list.some((r) => r.leader.toLowerCase() === slot.leader.toLowerCase())) {
                                                                                                                                                                            throw new Error("Cancel Request ইতিমধ্যে পাঠানো হয়েছে!");
                                                                                                                                                                              }
                                                                                                                                                                                const req: ReqItem = {
                                                                                                                                                                                    id: `${slot.leader.toLowerCase()}-${Date.now()}`,
                                                                                                                                                                                        teamName: slot.teamName,
                                                                                                                                                                                            leader: slot.leader,
                                                                                                                                                                                                players: slot.players,
                                                                                                                                                                                                    auto: slot.auto,
                                                                                                                                                                                                        feePaid: Number(slot.feePaid ?? t.fee ?? 0),
                                                                                                                                                                                                          };
                                                                                                                                                                                                            await setDoc(tRef(t.id), { cancelRequests: [...list, req] }, { merge: true });
                                                                                                                                                                                                            }

                                                                                                                                                                                                            export const withdrawJoinReq = (t: TourneyData, reqId: string) =>
                                                                                                                                                                                                              setDoc(
                                                                                                                                                                                                                  tRef(t.id),
                                                                                                                                                                                                                      { joinRequests: (t.joinRequests || []).filter((r) => r.id !== reqId) },
                                                                                                                                                                                                                          { merge: true }
                                                                                                                                                                                                                            );

                                                                                                                                                                                                                            export const withdrawCancelReq = (t: TourneyData, reqId: string) =>
                                                                                                                                                                                                                              setDoc(
                                                                                                                                                                                                                                  tRef(t.id),
                                                                                                                                                                                                                                      { cancelRequests: (t.cancelRequests || []).filter((r) => r.id !== reqId) },
                                                                                                                                                                                                                                          { merge: true }
                                                                                                                                                                                                                                            );

                                                                                                                                                                                                                                            export async function approveCancelReq(t: TourneyData, req: ReqItem) {
                                                                                                                                                                                                                                              const slots = (t.slots || [])
                                                                                                                                                                                                                                                  .filter((s) => s.leader.toLowerCase() !== req.leader.toLowerCase())
                                                                                                                                                                                                                                                      .map((s, idx) => ({ ...s, slotNo: idx + 1 }));
                                                                                                                                                                                                                                                        const cancelRequests = (t.cancelRequests || []).filter((r) => r.id !== req.id);
                                                                                                                                                                                                                                                          await refundPlayerFee(req.leader, Number(req.feePaid || 0));
                                                                                                                                                                                                                                                            await setDoc(tRef(t.id), { slots, cancelRequests }, { merge: true });
                                                                                                                                                                                                                                                            }

                                                                                                                                                                                                                                                            export async function approveJoinReq(t: TourneyData, req: ReqItem) {
                                                                                                                                                                                                                                                              const slots = t.slots || [];
                                                                                                                                                                                                                                                                if (slots.length >= t.maxSlots) {
                                                                                                                                                                                                                                                                    throw new Error("কোনো স্লট খালি নেই! আগে একটি ক্যান্সেল approve করুন।");
                                                                                                                                                                                                                                                                      }
                                                                                                                                                                                                                                                                        const nextSlot: SlotItem = {
                                                                                                                                                                                                                                                                            slotNo: slots.length + 1,
                                                                                                                                                                                                                                                                                teamName: req.teamName,
                                                                                                                                                                                                                                                                                    leader: req.leader,
                                                                                                                                                                                                                                                                                        players: req.players,
                                                                                                                                                                                                                                                                                            auto: req.auto,
                                                                                                                                                                                                                                                                                                feePaid: Number(req.feePaid || 0),
                                                                                                                                                                                                                                                                                                    checkedIn: false,
                                                                                                                                                                                                                                                                                                      };
                                                                                                                                                                                                                                                                                                        const joinRequests = (t.joinRequests || []).filter((r) => r.id !== req.id);
                                                                                                                                                                                                                                                                                                          await setDoc(tRef(t.id), { slots: [...slots, nextSlot], joinRequests }, { merge: true });
                                                                                                                                                                                                                                                                                                          }