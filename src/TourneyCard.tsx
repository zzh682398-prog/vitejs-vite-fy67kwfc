type CardProps = {
    title: string; status: string; mode: string; fee: number; prize: string;
      time: string; slotsUsed: number; maxSlots: number; host: string;
        joined: boolean; full: boolean; canJoin: boolean; onJoin: () => void;
        };

        export default function TourneyCard(p: CardProps) {
          const pct = Math.min(100, Math.round((p.slotsUsed / Math.max(1, p.maxSlots)) * 100));
            const live = p.status === "Live";
              return (
                  <div style={{ border: "1px solid rgba(57,255,20,0.28)", borderRadius: 12, padding: 10, background: "linear-gradient(145deg, rgba(16,28,20,0.95), rgba(10,14,12,0.98))", display: "grid", gap: 8 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
                                <div>
                                          <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                                                      <span style={{ fontSize: 15, fontWeight: 800, letterSpacing: 0.4, color: "#fff" }}>{p.title}</span>
                                                                  <span style={{ fontSize: 10, fontWeight: 700, padding: "2px 7px", borderRadius: 999, background: live ? "rgba(250,204,21,0.16)" : "rgba(57,255,20,0.14)", color: live ? "#facc15" : "#39ff14", border: `1px solid ${live ? "rgba(250,204,21,0.4)" : "rgba(57,255,20,0.35)"}` }}>{p.status}</span>
                                                                              <span style={{ fontSize: 10, padding: "2px 7px", borderRadius: 999, background: "rgba(255,255,255,0.06)", color: "#cbd5e1" }}>{p.mode}</span>
                                                                                        </div>
                                                                                                  <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 3 }}>Host: <b style={{ color: "#e2e8f0" }}>{p.host}</b> • {p.time}</div>
                                                                                                          </div>
                                                                                                                  <button type="button" className="button-submit" disabled={!p.canJoin} onClick={p.onJoin} style={{ padding: "7px 14px", fontSize: 12, fontWeight: 700, borderRadius: 8, whiteSpace: "nowrap" }}>
                                                                                                                            {p.joined ? "Joined" : p.full ? "Full" : "Join"}
                                                                                                                                    </button>
                                                                                                                                          </div>

                                                                                                                                                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
                                                                                                                                                        <div style={{ padding: "6px 8px", borderRadius: 8, background: "rgba(57,255,20,0.08)", border: "1px solid rgba(57,255,20,0.2)" }}>
                                                                                                                                                                  <div style={{ fontSize: 10, color: "#86efac" }}>ENTRY FEE</div>
                                                                                                                                                                            <div style={{ fontSize: 13, fontWeight: 800, color: "#39ff14" }}>{p.fee > 0 ? `৳${p.fee}` : "FREE"}</div>
                                                                                                                                                                                    </div>
                                                                                                                                                                                            <div style={{ padding: "6px 8px", borderRadius: 8, background: "rgba(250,204,21,0.08)", border: "1px solid rgba(250,204,21,0.22)" }}>
                                                                                                                                                                                                      <div style={{ fontSize: 10, color: "#fde047" }}>PRIZE POOL</div>
                                                                                                                                                                                                                <div style={{ fontSize: 13, fontWeight: 800, color: "#facc15" }}>{p.prize}</div>
                                                                                                                                                                                                                        </div>
                                                                                                                                                                                                                              </div>

                                                                                                                                                                                                                                    <div style={{ display: "grid", gap: 4 }}>
                                                                                                                                                                                                                                            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11 }}>
                                                                                                                                                                                                                                                      <span style={{ color: "#cbd5e1" }}>Slots: <b>{p.slotsUsed}/{p.maxSlots}</b></span>
                                                                                                                                                                                                                                                                <span style={{ color: "#39ff14" }}>{pct}%</span>
                                                                                                                                                                                                                                                                        </div>
                                                                                                                                                                                                                                                                                <div style={{ height: 5, borderRadius: 999, background: "rgba(255,255,255,0.08)", overflow: "hidden" }}>
                                                                                                                                                                                                                                                                                          <div style={{ width: `${pct}%`, height: "100%", background: "#39ff14" }} />
                                                                                                                                                                                                                                                                                                  </div>
                                                                                                                                                                                                                                                                                                        </div>
                                                                                                                                                                                                                                                                                                            </div>
                                                                                                                                                                                                                                                                                                              );
                                                                                                                                                                                                                                                                                                              }