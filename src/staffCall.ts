import { addDoc, collection, deleteDoc, doc, onSnapshot, setDoc } from "firebase/firestore";
import { db } from "./firebase";

export type CallPart = { name: string; role: string; muted?: boolean; at: number };
export type GroupCallDoc = { active?: boolean; hostName?: string; participants?: Record<string, CallPart> };

const ICE = { iceServers: [{ urls: "stun:stun.l.google.com:19302" }] };
const callRef = () => doc(db, "staffRoom", "groupCall");
const sigCol = () => collection(db, "staffRoom", "groupCall", "signals");

export const watchGroupCall = (cb: (d: GroupCallDoc) => void) =>
  onSnapshot(callRef(), (s) => cb(s.exists() ? (s.data() as GroupCallDoc) : {}));

  export const syncCallMute = async (peerId: string, cur: GroupCallDoc, muted: boolean) => {
    if (!cur.participants?.[peerId]) return;
      await setDoc(callRef(), { participants: { ...cur.participants, [peerId]: { ...cur.participants[peerId], muted } } }, { merge: true });
      };

      export const leaveCallDoc = async (peerId: string, cur: GroupCallDoc) => {
        const next = { ...(cur.participants || {}) };
          delete next[peerId];
            await setDoc(callRef(), { active: Object.keys(next).length > 0, participants: next, at: Date.now() }, { merge: true });
            };

            export function createCallSession(myId: string, stream: MediaStream) {
              const peers = new Map<string, RTCPeerConnection>();
                const audios = new Map<string, HTMLAudioElement>();

                  const makePc = (otherId: string) => {
                      const pc = new RTCPeerConnection(ICE);
                          stream.getTracks().forEach((tr) => pc.addTrack(tr, stream));
                              pc.ontrack = (ev) => {
                                    let el = audios.get(otherId);
                                          if (!el) { el = document.createElement("audio"); el.autoplay = true; audios.set(otherId, el); }
                                                el.srcObject = ev.streams[0];
                                                    };
                                                        pc.onicecandidate = (ev) => {
                                                              if (ev.candidate) addDoc(sigCol(), { from: myId, to: otherId, candidate: ev.candidate.toJSON(), at: Date.now() });
                                                                  };
                                                                      peers.set(otherId, pc);
                                                                          return pc;
                                                                            };

                                                                              const connectExisting = async (parts: Record<string, CallPart>) => {
                                                                                  for (const id of Object.keys(parts)) {
                                                                                        if (id === myId) continue;
                                                                                              const pc = makePc(id);
                                                                                                    const offer = await pc.createOffer();
                                                                                                          await pc.setLocalDescription(offer);
                                                                                                                await addDoc(sigCol(), { from: myId, to: id, sdp: pc.localDescription?.toJSON(), at: Date.now() });
                                                                                                                    }
                                                                                                                      };

                                                                                                                        const unsub = onSnapshot(sigCol(), async (snap) => {
                                                                                                                            for (const ch of snap.docChanges()) {
                                                                                                                                  if (ch.type !== "added") continue;
                                                                                                                                        const d = ch.doc.data() as any;
                                                                                                                                              if (d.to !== myId || !d.from || d.from === myId) continue;
                                                                                                                                                    const pc = peers.get(d.from) || makePc(d.from);
                                                                                                                                                          if (d.sdp) {
                                                                                                                                                                  await pc.setRemoteDescription(new RTCSessionDescription(d.sdp));
                                                                                                                                                                          if (d.sdp.type === "offer") {
                                                                                                                                                                                    await pc.setLocalDescription(await pc.createAnswer());
                                                                                                                                                                                              await addDoc(sigCol(), { from: myId, to: d.from, sdp: pc.localDescription?.toJSON(), at: Date.now() });
                                                                                                                                                                                                      }
                                                                                                                                                                                                            } else if (d.candidate) {
                                                                                                                                                                                                                    await pc.addIceCandidate(new RTCIceCandidate(d.candidate)).catch(() => {});
                                                                                                                                                                                                                          }
                                                                                                                                                                                                                                await deleteDoc(ch.doc.ref).catch(() => {});
                                                                                                                                                                                                                                    }
                                                                                                                                                                                                                                      });

                                                                                                                                                                                                                                        return {
                                                                                                                                                                                                                                            connectExisting,
                                                                                                                                                                                                                                                stop: () => {
                                                                                                                                                                                                                                                      unsub();
                                                                                                                                                                                                                                                            peers.forEach((p) => p.close()); peers.clear();
                                                                                                                                                                                                                                                                  audios.forEach((a) => a.remove()); audios.clear();
                                                                                                                                                                                                                                                                        stream.getTracks().forEach((t) => t.stop());
                                                                                                                                                                                                                                                                            },
                                                                                                                                                                                                                                                                              };
                                                                                                                                                                                                                                                                              }

                                                                                                                                                                                                                                                                              export const joinCallRoom = async (peerId: string, name: string, role: string, cur: GroupCallDoc) => {
                                                                                                                                                                                                                                                                                const stream = await navigator.mediaDevices.getUserMedia({ audio: true }).catch(() => null);
                                                                                                                                                                                                                                                                                  if (!stream) return null;
                                                                                                                                                                                                                                                                                    const nextParts = { ...(cur.participants || {}), [peerId]: { name, role, muted: false, at: Date.now() } };
                                                                                                                                                                                                                                                                                      await setDoc(callRef(), { active: true, hostName: cur.hostName || name, participants: nextParts, at: Date.now() }, { merge: true });
                                                                                                                                                                                                                                                                                        const session = createCallSession(peerId, stream);
                                                                                                                                                                                                                                                                                          await session.connectExisting(cur.participants || {});
                                                                                                                                                                                                                                                                                            return { stream, session };
                                                                                                                                                                                                                                                                                            };