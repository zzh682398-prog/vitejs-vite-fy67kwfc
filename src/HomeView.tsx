import { useEffect, useState } from "react";
import { doc, onSnapshot, setDoc } from "firebase/firestore";
import { db } from "./firebase";
import { canEditContent, cleanModPatch, resolveStaffRole, writeActivityHistory, type StaffRole } from "./modService";
import ProfileView from "./ProfileView.tsx";

export type UserAcc = { name: string; username: string; email: string; password: string };
type SectionKey = "tournament" | "trading" | "update" | "profile";
type Props = { user: UserAcc; onUpdateUser: (updated: UserAcc) => void; onLogout: () => void };

export default function HomeView({ user, onUpdateUser, onLogout }: Props) {
  const [selected, setSelected] = useState<SectionKey | null>(null);
    const [openProfile, setOpenProfile] = useState(false);
      const [role, setRole] = useState<StaffRole>("user");
        const [editing, setEditing] = useState(false);
          const [bannerTitle, setBannerTitle] = useState("");
            const [guideNote, setGuideNote] = useState("");
              const [tTitle, setTTitle] = useState("");
                const [tNote, setTNote] = useState("");

                  useEffect(() => {
                      resolveStaffRole(user).then(setRole);
                          return onSnapshot(doc(db, "esport_tread", "guide_config"), (s) => {
                                if (!s.exists()) return;
                                      const d = s.data() as Record<string, any>;
                                            setBannerTitle(String(d.homeBannerTitle || ""));
                                                  setGuideNote(String(d.homeBannerSub || ""));
                                                      });
                                                        }, [user.email, user.name]);

                                                          if (openProfile) {
                                                              return <ProfileView user={user} onUpdateUser={onUpdateUser} onBack={() => setOpenProfile(false)} onLogout={onLogout} />;
                                                                }

                                                                  const canEdit = canEditContent(role);
                                                                    const items: { key: SectionKey; title: string; desc: string }[] = [
                                                                        { key: "tournament", title: "TOURNAMENT", desc: "ম্যাচ, স্ক্রিম ও টুর্নামেন্টে জয়েন করার সেকশন।" },
                                                                            { key: "trading", title: "TRADING", desc: "ট্রেডিং ও লেনদেন সংক্রান্ত অপশন।" },
                                                                                { key: "update", title: "UPDATE", desc: "সর্বশেষ নোটিশ ও আপডেট তথ্য।" },
                                                                                    { key: "profile", title: "PROFILE", desc: `${user.name} (@${user.username}) এর প্রোফাইল ও আইডি।` },
                                                                                      ];

                                                                                        async function saveHomeText() {
                                                                                            const nt = tTitle.trim(), nn = tNote.trim();
                                                                                                await setDoc(doc(db, "esport_tread", "guide_config"), cleanModPatch({ homeBannerTitle: nt, homeBannerSub: nn }), { merge: true });
                                                                                                    setBannerTitle(nt); setGuideNote(nn); setEditing(false);
                                                                                                        await writeActivityHistory({ email: user.email, name: user.name, role }, "HOME", "TEXT_EDIT", `${nt || "Banner"} | ${nn}`);
                                                                                                          }

                                                                                                            return (
                                                                                                                <div className="home-wrap"><div className="home-container">
                                                                                                                      <div className="home-top">
                                                                                                                              <div>
                                                                                                                                        <h1 className="home-welcome">{bannerTitle || <>WELCOME TO <span>ESPORTS TREAD</span></>}</h1>
                                                                                                                                                  <p className="home-sub">প্লেয়ার: <strong>{user.name}</strong> (@{user.username})</p>
                                                                                                                                                          </div>
                                                                                                                                                                  <div style={{ display: "flex", gap: 6 }}>
                                                                                                                                                                            {canEdit && <button type="button" className="logout-btn" onClick={() => { setTTitle(bannerTitle); setTNote(guideNote); setEditing(!editing); }}>{editing ? "Cancel" : "Edit"}</button>}
                                                                                                                                                                                      <button type="button" className="logout-btn" onClick={onLogout}>Logout</button>
                                                                                                                                                                                              </div>
                                                                                                                                                                                                    </div>

                                                                                                                                                                                                          {canEdit && editing && (
                                                                                                                                                                                                                  <div className="guide-card" style={{ display: "grid", gap: 6, marginBottom: 10 }}>
                                                                                                                                                                                                                            <input value={tTitle} onChange={(e) => setTTitle(e.target.value)} placeholder="Home Banner Title" />
                                                                                                                                                                                                                                      <textarea rows={2} value={tNote} onChange={(e) => setTNote(e.target.value)} placeholder="Home Notice / Guide Text" />
                                                                                                                                                                                                                                                <button type="button" className="button-submit" onClick={saveHomeText}>Save Home Text</button>
                                                                                                                                                                                                                                                        </div>
                                                                                                                                                                                                                                                              )}

                                                                                                                                                                                                                                                                    <div className="guide-card">
                                                                                                                                                                                                                                                                            <h2 className="guide-title">ওয়েবসাইট কীভাবে ব্যবহার করবেন</h2>
                                                                                                                                                                                                                                                                                    <p className="guide-desc">{guideNote || "ESPORT TREAD প্ল্যাটফর্মে নিচে স্ক্রল করে পছন্দের সেকশন বেছে নিন:"}</p>
                                                                                                                                                                                                                                                                                            <ul className="guide-list">
                                                                                                                                                                                                                                                                                                      <li>১. <strong>Tournament</strong>-এ ম্যাচ ও ইভেন্ট দেখুন।</li>
                                                                                                                                                                                                                                                                                                                <li>২. <strong>Trading</strong> ও <strong>Update</strong> সেকশনে লেনদেন এবং সকল ধরনের তথ্য চেক করুন।</li>
                                                                                                                                                                                                                                                                                                                          <li>৩. <strong>Profile</strong> সেকশনে নিজের ছবি, FF UID ও সোশ্যাল মিডিয়া সেট করুন।</li>
                                                                                                                                                                                                                                                                                                                                  </ul>
                                                                                                                                                                                                                                                                                                                                        </div>

                                                                                                                                                                                                                                                                                                                                              <h3 className="section-heading">নিচে স্ক্রল করে সেকশন বেছে নিন</h3>
                                                                                                                                                                                                                                                                                                                                                    <div className="nav-cards">
                                                                                                                                                                                                                                                                                                                                                            {items.map((item) => (
                                                                                                                                                                                                                                                                                                                                                                      <button key={item.key} type="button" className={`nav-card ${selected === item.key ? "active" : ""}`} onClick={() => { setSelected(item.key); if (item.key === "profile") setOpenProfile(true); }}>
                                                                                                                                                                                                                                                                                                                                                                                  <div className="nav-card-title">{item.title}</div>
                                                                                                                                                                                                                                                                                                                                                                                              <div className="nav-card-text">{item.desc}</div>
                                                                                                                                                                                                                                                                                                                                                                                                        </button>
                                                                                                                                                                                                                                                                                                                                                                                                                ))}
                                                                                                                                                                                                                                                                                                                                                                                                                      </div>

                                                                                                                                                                                                                                                                                                                                                                                                                            {selected && selected !== "profile" && <div className="status-banner"><strong>{selected.toUpperCase()}</strong> অপশন সিলেক্ট করা হয়েছে—পরবর্তী ধাপে তৈরি করব।</div>}
                                                                                                                                                                                                                                                                                                                                                                                                                                </div></div>
                                                                                                                                                                                                                                                                                                                                                                                                                                  );
                                                                                                                                                                                                                                                                                                                                                                                                                                  }