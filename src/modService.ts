import { addDoc, collection, doc, getDoc, getDocs, setDoc } from "firebase/firestore";
import { db } from "./firebase";

export const OWNER_EMAIL = "esportstread@gmail.com";
export const OWNER_PASS = "Nusrat";
export type StaffRole = "owner" | "moderator" | "host" | "user";

const LOCKED_KEYS = ["name", "nameLower", "mainName", "createdAt", "ownerEmail"];
const norm = (s?: string) => String(s || "").trim().toLowerCase();

export async function resolveStaffRole(user?: { email?: string; name?: string } | null): Promise<StaffRole> {
  if (!user) return "user";
    const em = norm(user.email), nm = norm(user.name);
      if (em === OWNER_EMAIL) return "owner";
        const snap = await getDocs(collection(db, "moderators")).catch(() => null);
          if (!snap) return "user";
            for (const d of snap.docs) {
                const data = d.data() as Record<string, any>;
                    if (data.active === false) continue;
                        const mName = norm(data.mainNameLower || data.mainName), mEmail = norm(data.email || d.id);
                            if ((nm && mName && nm === mName) || (em && mEmail && em === mEmail)) {
                                  return data.role === "owner" ? "owner" : data.role === "host" ? "host" : "moderator";
                                      }
                                        }
                                          return "user";
                                          }

                                          export const canSeeModTab = (role: StaffRole) => role === "owner" || role === "moderator" || role === "host";
                                          export const canEditContent = (role: StaffRole) => role === "owner" || role === "moderator" || role === "host";
                                          export const canEditOtherProfileOrTeam = (role: StaffRole, viewerEmail?: string, targetEmail?: string) =>
                                            role === "owner" || (!!viewerEmail && !!targetEmail && norm(viewerEmail) === norm(targetEmail));

                                            export function cleanModPatch<T extends Record<string, any>>(patch: T): Partial<T> {
                                              const safe: Record<string, any> = { ...patch };
                                                for (const k of LOCKED_KEYS) delete safe[k];
                                                  return safe as Partial<T>;
                                                  }

                                                  export async function writeActivityHistory(
                                                    actor: { email: string; name: string; role?: StaffRole },
                                                      section: "HOME" | "TOURNEY" | "TRADING" | "UPDATES" | "STAFF",
                                                        action: string,
                                                          detail = "",
                                                            extra?: Record<string, any>
                                                            ) {
                                                              const payload = {
                                                                  actorName: actor.name, byName: actor.name, actorEmail: norm(actor.email),
                                                                      byRole: actor.role || "staff", section, action, detail, ...(extra || {}), at: Date.now(),
                                                                        };
                                                                          await Promise.all([
                                                                              addDoc(collection(db, "modLogs"), payload).catch(() => {}),
                                                                                  addDoc(collection(db, "tourneyHistory"), { ...payload, tourneyTitle: extra?.tourneyTitle || detail || action }).catch(() => {}),
                                                                                    ]);
                                                                                    }

                                                                                    export const writeModLog = (actor: { email: string; name: string }, action: string, target: string, note = "", extra?: Record<string, any>) =>
                                                                                      writeActivityHistory(actor, "STAFF", action, `${target}${note ? ` (${note})` : ""}`, extra);

                                                                                      export const recordTourneyHistory = (actor: { email: string; name: string; role: StaffRole }, payload: Record<string, any>) =>
                                                                                        writeActivityHistory(actor, "TOURNEY", payload.eventType || "UPDATE", payload.tourneyTitle || "", payload);

                                                                                        export async function sendPrizeWithHistory(actor: { email: string; name: string; role: StaffRole }, tourneyTitle: string, recipientEmail: string, amount: number, note = "") {
                                                                                          const key = norm(recipientEmail), cleanAmt = Math.max(0, Number(amount) || 0);
                                                                                            if (!key || cleanAmt <= 0) throw new Error("Invalid prize input");
                                                                                              const ref = doc(db, "wallets", key);
                                                                                                const snap = await getDoc(ref);
                                                                                                  const next = (snap.exists() ? Number(snap.data().balance) || 0 : 0) + cleanAmt;
                                                                                                    await setDoc(ref, { balance: next }, { merge: true });
                                                                                                      await writeActivityHistory(actor, "TOURNEY", "PRIZE_SENT", `${tourneyTitle} -> ${key} (৳${cleanAmt}) ${note}`, { tourneyTitle, recipient: key, amount: cleanAmt });
                                                                                                        return next;
                                                                                                        }

                                                                                                        export async function adjustUserWallet(actor: { email: string; name: string }, targetEmail: string, deltaAmount: number, reason: string) {
                                                                                                          const key = norm(targetEmail);
                                                                                                            const ref = doc(db, "wallets", key);
                                                                                                              const snap = await getDoc(ref);
                                                                                                                const next = Math.max(0, (snap.exists() ? Number(snap.data().balance) || 0 : 0) + deltaAmount);
                                                                                                                  await setDoc(ref, { balance: next }, { merge: true });
                                                                                                                    await writeActivityHistory(actor, "STAFF", deltaAmount >= 0 ? "WALLET_ADD" : "WALLET_DEDUCT", `${key}: ${deltaAmount} (${reason})`);
                                                                                                                      return next;
                                                                                                                      }

                                                                                                                      export function extractSafeUrl(text: string): string | null {
                                                                                                                        const m = text.match(/https?:\/\/[^\s]+/i);
                                                                                                                          if (!m) return null;
                                                                                                                            try { const u = new URL(m[0]); return u.protocol === "https:" || u.protocol === "http:" ? u.toString() : null; } catch { return null; }
                                                                                                                            }