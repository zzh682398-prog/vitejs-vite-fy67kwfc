import { useEffect, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { doc, getDoc, onSnapshot, setDoc } from "firebase/firestore";
import "./App.css";
import { auth, db } from "./firebase";
import AuthView from "./AuthView";
import HomeView, { type UserAcc } from "./HomeView";
import ProfileView from "./ProfileView";
import UpdateView from "./UpdateView";
import TourneyView from "./TourneyView";
import TradingView from "./TradingView";
import ModPanel from "./ModPanel";
import { canEditContent, canSeeModTab, cleanModPatch, resolveStaffRole, writeActivityHistory, type StaffRole } from "./modService";

type TabKey = "home" | "tournament" | "trading" | "update" | "profile" | "mod";

const BASE_NAV: { key: TabKey; label: string }[] = [
  { key: "home", label: "HOME" },
    { key: "tournament", label: "TOURNEY" },
      { key: "trading", label: "TRADING" },
        { key: "update", label: "UPDATES" },
          { key: "profile", label: "PROFILE" },
          ];

          export default function App() {
            const [users, setUsers] = useState<UserAcc[]>([]);
              const [currentUser, setCurrentUser] = useState<UserAcc | null>(null);
                const [role, setRole] = useState<StaffRole>("user");
                  const [ready, setReady] = useState(false);
                    const [tab, setTab] = useState<TabKey>("home");
                      const [tradingNote, setTradingNote] = useState("");
                        const [editTrade, setEditTrade] = useState(false);
                          const [tradeDraft, setTradeDraft] = useState("");

                            useEffect(() => {
                                const unsub = onAuthStateChanged(auth, async (fbUser) => {
                                      if (fbUser) {
                                              const email = fbUser.email || "";
                                                      const snap = await getDoc(doc(db, "users", email.toLowerCase())).catch(() => null);
                                                              const savedData = snap?.exists() ? snap.data() : null;
                                                                      const fallbackName = savedData?.name || fbUser.displayName || email.split("@")[0] || "Player";
                                                                              setCurrentUser((prev) =>
                                                                                        prev && prev.email.toLowerCase() === email.toLowerCase()
                                                                                                    ? prev
                                                                                                                : { name: fallbackName, username: savedData?.username || fallbackName.replace(/\s+/g, "").toLowerCase(), email, password: "" }
                                                                                                                        );
                                                                                                                              }
                                                                                                                                    setReady(true);
                                                                                                                                        });
                                                                                                                                            return () => unsub();
                                                                                                                                              }, []);

                                                                                                                                                useEffect(() => {
                                                                                                                                                    if (!currentUser) { setRole("user"); return; }
                                                                                                                                                        resolveStaffRole(currentUser).then(setRole);
                                                                                                                                                          }, [currentUser]);

                                                                                                                                                            useEffect(() => {
                                                                                                                                                                return onSnapshot(doc(db, "esport_tread", "guide_config"), (snap) => {
                                                                                                                                                                      if (snap.exists() && typeof snap.data().tradingSlot === "string") setTradingNote(snap.data().tradingSlot);
                                                                                                                                                                          });
                                                                                                                                                                            }, []);

                                                                                                                                                                              async function handleLogout() {
                                                                                                                                                                                  await signOut(auth).catch(() => {});
                                                                                                                                                                                      setCurrentUser(null); setRole("user"); setTab("home");
                                                                                                                                                                                        }

                                                                                                                                                                                          function updateUser(updated: UserAcc) {
                                                                                                                                                                                              setCurrentUser(updated);
                                                                                                                                                                                                  setUsers((prev) => prev.map((u) => (u.email === updated.email ? updated : u)));
                                                                                                                                                                                                    }

                                                                                                                                                                                                      async function saveTradingNote() {
                                                                                                                                                                                                          if (!currentUser || !canEditContent(role)) return;
                                                                                                                                                                                                              const clean = tradeDraft.trim();
                                                                                                                                                                                                                  await setDoc(doc(db, "esport_tread", "guide_config"), cleanModPatch({ tradingSlot: clean }), { merge: true });
                                                                                                                                                                                                                      setTradingNote(clean); setEditTrade(false);
                                                                                                                                                                                                                          await writeActivityHistory({ email: currentUser.email, name: currentUser.name, role }, "TRADING", "TEXT_EDIT", clean || "Cleared");
                                                                                                                                                                                                                            }

                                                                                                                                                                                                                              if (!ready) {
                                                                                                                                                                                                                                  return <div className="home-wrap"><div className="home-container" style={{ textAlign: "center", paddingTop: 60 }}><p className="guide-title">Connecting ESPORT TREAD...</p></div></div>;
                                                                                                                                                                                                                                    }

                                                                                                                                                                                                                                      if (!currentUser) {
                                                                                                                                                                                                                                          return <AuthView users={users} onRegister={(newUser) => { setUsers([newUser, ...users]); setCurrentUser(newUser); }} onLogin={(foundUser) => setCurrentUser(foundUser)} />;
                                                                                                                                                                                                                                            }

                                                                                                                                                                                                                                              const navItems = canSeeModTab(role) ? [...BASE_NAV, { key: "mod" as TabKey, label: "MOD" }] : BASE_NAV;

                                                                                                                                                                                                                                                return (
                                                                                                                                                                                                                                                    <div style={{ paddingBottom: 72 }}>
                                                                                                                                                                                                                                                          <style>{`
                                                                                                                                                                                                                                                                  .section-heading, .nav-cards, .status-banner { display: none !important; }
                                                                                                                                                                                                                                                                          .bottom-nav { position: fixed; bottom: 12px; left: 50%; transform: translateX(-50%); width: calc(100% - 24px); max-width: 480px; z-index: 999; display: flex; justify-content: space-around; align-items: center; gap: 4px; padding: 6px; border-radius: 999px; background: rgba(8, 16, 10, 0.95); border: 1px solid #39ff14; box-shadow: 0 0 18px rgba(57, 255, 20, 0.25); backdrop-filter: blur(8px); }
                                                                                                                                                                                                                                                                                  .bottom-nav .nav-btn { flex: 1; padding: 8px 6px; border: none; border-radius: 999px; background: transparent; color: #39ff14; font-weight: 700; font-size: 11px; letter-spacing: 0.4px; cursor: pointer; transition: 0.2s; }
                                                                                                                                                                                                                                                                                          .bottom-nav .nav-btn.active { background: #39ff14; color: #000; box-shadow: 0 0 12px rgba(57, 255, 20, 0.5); }
                                                                                                                                                                                                                                                                                                `}</style>

                                                                                                                                                                                                                                                                                                      {tab === "home" && <HomeView user={currentUser} onUpdateUser={updateUser} onLogout={handleLogout} />}
                                                                                                                                                                                                                                                                                                            {tab === "tournament" && <TourneyView user={currentUser} />}
                                                                                                                                                                                                                                                                                                                  {tab === "trading" && (
                                                                                                                                                                                                                                                                                                                          <TradingView
                                                                                                                                                                                                                                                                                                                                    user={currentUser}
                                                                                                                                                                                                                                                                                                                                              canEdit={canEditContent(role)}
                                                                                                                                                                                                                                                                                                                                                        tradingNote={tradingNote}
                                                                                                                                                                                                                                                                                                                                                                  editTrade={editTrade}
                                                                                                                                                                                                                                                                                                                                                                            tradeDraft={tradeDraft}
                                                                                                                                                                                                                                                                                                                                                                                      onToggleEdit={() => { setTradeDraft(tradingNote); setEditTrade(!editTrade); }}
                                                                                                                                                                                                                                                                                                                                                                                                onDraftChange={setTradeDraft}
                                                                                                                                                                                                                                                                                                                                                                                                          onSaveNote={saveTradingNote}
                                                                                                                                                                                                                                                                                                                                                                                                                  />
                                                                                                                                                                                                                                                                                                                                                                                                                        )}
                                                                                                                                                                                                                                                                                                                                                                                                                              {tab === "update" && <UpdateView user={currentUser} />}
                                                                                                                                                                                                                                                                                                                                                                                                                                    {tab === "profile" && <ProfileView user={currentUser} onUpdateUser={updateUser} onLogout={handleLogout} />}
                                                                                                                                                                                                                                                                                                                                                                                                                                          {tab === "mod" && canSeeModTab(role) && <ModPanel user={currentUser} />}

                                                                                                                                                                                                                                                                                                                                                                                                                                                <nav className="bottom-nav">
                                                                                                                                                                                                                                                                                                                                                                                                                                                        {navItems.map((item) => <button key={item.key} type="button" className={`nav-btn ${tab === item.key ? "active" : ""}`} onClick={() => setTab(item.key)}>{item.label}</button>)}
                                                                                                                                                                                                                                                                                                                                                                                                                                                              </nav>
                                                                                                                                                                                                                                                                                                                                                                                                                                                                  </div>
                                                                                                                                                                                                                                                                                                                                                                                                                                                                    );
                                                                                                                                                                                                                                                                                                                                                                                                                                                                    }