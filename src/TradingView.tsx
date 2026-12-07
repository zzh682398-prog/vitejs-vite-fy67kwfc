import { useEffect, useState } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import CoinRedeemModal from "./CoinRedeemModal";
import { formatCoins } from "./coinRules";
import { db } from "./firebase";
import type { UserAcc } from "./HomeView";
import PredictionSection from "./PredictionSection";
import WalletTopPopup from "./WalletTopPopup";

type TradingProps = { user: UserAcc; canEdit: boolean; tradingNote: string; editTrade: boolean; tradeDraft: string; onToggleEdit: () => void; onDraftChange: (v: string) => void; onSaveNote: () => void };

export default function TradingView({ user, canEdit, tradingNote, editTrade, tradeDraft, onToggleEdit, onDraftChange, onSaveNote }: TradingProps) {
  const [msg, setMsg] = useState("");
    const [coins, setCoins] = useState(0);
      const [redeemOpen, setRedeemOpen] = useState(false);
        const wKey = String(user.email || user.username || user.name || "").trim().toLowerCase();

          useEffect(() => {
              const u = onSnapshot(doc(db, "coinWallets", wKey), (s) => setCoins(s.exists() ? Number(s.data().coins) || 0 : 0));
                  return () => u();
                    }, [wKey]);

                      return (
                          <div className="home-wrap">
                                <div className="home-container" style={{ display: "grid", gap: 10 }}>
                                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, padding: "12px 15px", borderRadius: 16, background: "linear-gradient(155deg,#111d16 0%,#080d0a 100%)", border: "1px solid rgba(57,255,20,0.28)" }}>
                                                  <div style={{ fontSize: 12, fontWeight: 800, color: "#cbd5e1" }}>REDEEM YOUR COIN</div>
                                                            <button type="button" onClick={() => setRedeemOpen(true)} style={{ display: "flex", alignItems: "center", gap: 6, padding: "7px 12px", borderRadius: 11, border: "1px solid rgba(250,204,21,0.5)", background: "linear-gradient(135deg,#facc15,#f59e0b)", color: "#090b05", fontWeight: 900, fontSize: 12, cursor: "pointer" }}>
                                                                        <span>🪙 {formatCoins(coins)}</span>
                                                                                    <span>• Redeem</span>
                                                                                              </button>
                                                                                                      </div>

                                                                                                              <WalletTopPopup user={user} onInfo={setMsg} />
                                                                                                                      <CoinRedeemModal open={redeemOpen} onClose={() => setRedeemOpen(false)} user={user} coins={coins} onInfo={setMsg} />
                                                                                                                              {msg && <div style={{ color: "#39ff14", fontSize: 12, fontWeight: 700 }}>{msg}</div>}

                                                                                                                                      <div style={{ padding: "14px 16px", borderRadius: 16, background: "linear-gradient(155deg,#101914 0%,#080d0a 100%)", border: "1px solid rgba(255,255,255,0.1)" }}>
                                                                                                                                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                                                                                                                                            <h2 className="guide-title" style={{ margin: 0 }}>TRADING</h2>
                                                                                                                                                                        {canEdit && <button type="button" className="logout-btn" onClick={onToggleEdit}>{editTrade ? "Cancel" : "Edit"}</button>}
                                                                                                                                                                                  </div>
                                                                                                                                                                                            <p className="guide-desc" style={{ marginTop: 6, marginBottom: 0 }}>{tradingNote || "Trading marketplace Started."}</p>
                                                                                                                                                                                                    </div>

                                                                                                                                                                                                            <PredictionSection wKey={wKey} coins={coins} canEdit={canEdit} />

                                                                                                                                                                                                                    {canEdit && editTrade && (
                                                                                                                                                                                                                              <div className="guide-card" style={{ display: "grid", gap: 6 }}>
                                                                                                                                                                                                                                          <textarea rows={3} value={tradeDraft} onChange={(e) => onDraftChange(e.target.value)} placeholder="Trading info / rules..." />
                                                                                                                                                                                                                                                      <button type="button" className="button-submit" onClick={onSaveNote}>Save Trading Text</button>
                                                                                                                                                                                                                                                                </div>
                                                                                                                                                                                                                                                                        )}
                                                                                                                                                                                                                                                                              </div>
                                                                                                                                                                                                                                                                                  </div>
                                                                                                                                                                                                                                                                                    );
                                                                                                                                                                                                                                                                                    }