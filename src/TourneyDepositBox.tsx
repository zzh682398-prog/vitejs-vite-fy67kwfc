import { useEffect, useState } from "react";
import { addDoc, collection, doc, onSnapshot } from "firebase/firestore";
import { db } from "./firebase";
import { MethodLogo, MIN_DEPOSIT, type PayMethod } from "./walletRules";

type Props = {
  user: { name: string; username?: string; email?: string };
    open: boolean;
      onClose: () => void;
        onInfo: (m: string) => void;
        };

        const norm = (s?: string) => String(s || "").trim().toLowerCase();
        const inp = { width: "100%", padding: "9px 11px", borderRadius: 9, border: "1px solid rgba(57,255,20,0.25)", background: "#070c09", color: "#f8fafc", fontSize: 13, boxSizing: "border-box" as const };

        export default function TourneyDepositBox({ user, open, onClose, onInfo }: Props) {
          const [nums, setNums] = useState<Record<PayMethod, string>>({ bKash: "01711000001", Nagad: "01811000002" });
            const [usedTrx, setUsedTrx] = useState<string[]>([]);
              const [method, setMethod] = useState<PayMethod>("bKash");
                const [amt, setAmt] = useState("");
                  const [trx, setTrx] = useState("");
                    const [confirmVal, setConfirmVal] = useState<number | null>(null);

                      const wKey = norm(user.email || user.username || user.name);

                        useEffect(() => {
                            if (!open) return;
                                const u1 = onSnapshot(doc(db, "walletConfig", "main"), (s) => {
                                      if (s.exists()) setNums({ bKash: String(s.data().bKash || "01711000001"), Nagad: String(s.data().Nagad || "01811000002") });
                                          });
                                              const u2 = onSnapshot(collection(db, "walletRequests"), (s) =>
                                                    setUsedTrx(s.docs.map((d) => d.data()).filter((x) => x.kind === "Deposit").map((x) => String(x.refOrPhone || "").toUpperCase()))
                                                        );
                                                            return () => { u1(); u2(); };
                                                              }, [open]);

                                                                if (!open) return null;

                                                                  const proceed = () => {
                                                                      const val = Number(amt);
                                                                          if (!val || val < MIN_DEPOSIT) return onInfo(`Minimum deposit ৳${MIN_DEPOSIT}।`);
                                                                              setConfirmVal(val);
                                                                                };

                                                                                  const submitDep = async () => {
                                                                                      const val = confirmVal ?? Number(amt);
                                                                                          const code = trx.trim().toUpperCase();
                                                                                              if (!val || val < MIN_DEPOSIT) return onInfo(`Minimum deposit ৳${MIN_DEPOSIT}।`);
                                                                                                  if (!code) return onInfo("Transaction ID দিন।");
                                                                                                      if (usedTrx.includes(code)) return onInfo("এই Transaction ID আগে ব্যবহার হয়েছে।");
                                                                                                          const at = Date.now();
                                                                                                              await addDoc(collection(db, "walletRequests"), { kind: "Deposit", method, amount: val, refOrPhone: code, userKey: wKey, userName: user.name, status: "Pending", at });
                                                                                                                  await addDoc(collection(db, "walletLogs"), { actor: user.name, action: "DEPOSIT_SUBMIT", detail: `${method} ৳${val} (TrxID: ${code})`, at }).catch(() => {});
                                                                                                                      setAmt(""); setTrx(""); setConfirmVal(null); onClose();
                                                                                                                          onInfo("ডিপোজিট রিকোয়েস্ট পাঠানো হয়েছে। Approve হলে ব্যালেন্সে যোগ হবে।");
                                                                                                                            };

                                                                                                                              return (
                                                                                                                                  <div style={{ display: "grid", gap: 8, padding: 12, borderRadius: 14, background: "#0d1611", border: "1px solid rgba(57,255,20,0.55)" }}>
                                                                                                                                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                                                                                                                                <b style={{ fontSize: 12, color: "#39ff14" }}>DEPOSIT MONEY (MIN ৳{MIN_DEPOSIT})</b>
                                                                                                                                                        <button type="button" onClick={() => { setConfirmVal(null); onClose(); }} style={{ padding: "4px 9px", borderRadius: 7, border: "1px solid rgba(255,255,255,0.2)", background: "transparent", color: "#e2e8f0", fontSize: 11, cursor: "pointer" }}>X</button>
                                                                                                                                                              </div>
                                                                                                                                                                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
                                                                                                                                                                            {(["bKash", "Nagad"] as PayMethod[]).map((m) => (
                                                                                                                                                                                      <div key={m} style={{ padding: 8, borderRadius: 9, background: "#121d17", display: "grid", gap: 4 }}>
                                                                                                                                                                                                  <MethodLogo method={m} />
                                                                                                                                                                                                              <span style={{ fontSize: 12, fontWeight: 800, color: "#f8fafc" }}>{nums[m]}</span>
                                                                                                                                                                                                                          <button type="button" onClick={async () => { try { await navigator.clipboard?.writeText(nums[m]); } catch {} onInfo(`${m} কপি হয়েছে`); }} style={{ padding: "4px 6px", borderRadius: 6, border: "1px solid rgba(57,255,20,0.3)", background: "rgba(57,255,20,0.08)", color: "#39ff14", fontSize: 10, fontWeight: 700, cursor: "pointer" }}>Copy</button>
                                                                                                                                                                                                                                    </div>
                                                                                                                                                                                                                                            ))}
                                                                                                                                                                                                                                                  </div>
                                                                                                                                                                                                                                                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
                                                                                                                                                                                                                                                                {(["bKash", "Nagad"] as PayMethod[]).map((m) => <button key={m} type="button" onClick={() => setMethod(m)} style={{ padding: 7, borderRadius: 8, border: method === m ? "1.5px solid #39ff14" : "1px solid rgba(255,255,255,0.12)", background: "#090f0c", display: "flex", justifyContent: "center", cursor: "pointer" }}><MethodLogo method={m} /></button>)}
                                                                                                                                                                                                                                                                      </div>
                                                                                                                                                                                                                                                                            <input type="number" value={amt} onChange={(e) => setAmt(e.target.value)} placeholder={`Amount (Min ৳${MIN_DEPOSIT})`} style={inp} />
                                                                                                                                                                                                                                                                                  {confirmVal === null ? (
                                                                                                                                                                                                                                                                                          <button type="button" onClick={proceed} style={{ padding: 9, borderRadius: 9, border: "none", background: "#39ff14", color: "#040906", fontWeight: 900, fontSize: 12, cursor: "pointer" }}>Confirm Deposit</button>
                                                                                                                                                                                                                                                                                                ) : (
                                                                                                                                                                                                                                                                                                        <div style={{ display: "grid", gap: 6, padding: 8, borderRadius: 9, background: "#08110c", border: "1px solid #39ff14" }}>
                                                                                                                                                                                                                                                                                                                  <div style={{ fontSize: 11, fontWeight: 700, color: "#f8fafc" }}>Send ৳{confirmVal} to {method} ({nums[method]}) & enter TrxID:</div>
                                                                                                                                                                                                                                                                                                                            <input value={trx} onChange={(e) => setTrx(e.target.value)} placeholder="Transaction ID" style={inp} />
                                                                                                                                                                                                                                                                                                                                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
                                                                                                                                                                                                                                                                                                                                                  <button type="button" onClick={submitDep} style={{ padding: 8, borderRadius: 8, border: "none", background: "#39ff14", color: "#040906", fontWeight: 800, fontSize: 11, cursor: "pointer" }}>Submit</button>
                                                                                                                                                                                                                                                                                                                                                              <button type="button" onClick={() => setConfirmVal(null)} style={{ padding: 8, borderRadius: 8, border: "1px solid rgba(255,255,255,0.2)", background: "transparent", color: "#e2e8f0", fontSize: 11, cursor: "pointer" }}>Cancel</button>
                                                                                                                                                                                                                                                                                                                                                                        </div>
                                                                                                                                                                                                                                                                                                                                                                                </div>
                                                                                                                                                                                                                                                                                                                                                                                      )}
                                                                                                                                                                                                                                                                                                                                                                                          </div>
                                                                                                                                                                                                                                                                                                                                                                                            );
                                                                                                                                                                                                                                                                                                                                                                                            }