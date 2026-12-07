import { useState, type ChangeEvent } from "react";
import { compressLogo } from "./teamMedia";
import { ROLES, type Member, type PlayerRole, type Team, type TeamType } from "./teamTypes";

type Props = {
  me: Member & { uid?: string };
    onCreated: (team: Team) => void;
    };

    export function TeamCreateCard({ me, onCreated }: Props) {
      const [name, setName] = useState("");
        const [tag, setTag] = useState("");
          const [logo, setLogo] = useState("");
            const [type, setType] = useState<TeamType>("Squad");
              const [bio, setBio] = useState("");
                const [role, setRole] = useState<PlayerRole>("IGL");

                  async function pickLogo(e: ChangeEvent<HTMLInputElement>) {
                      const f = e.target.files?.[0];
                          if (!f) return;
                              const data = await compressLogo(f).catch(() => "");
                                  if (data) setLogo(data);
                                    }

                                      function submit() {
                                          if (!name.trim()) return;
                                              onCreated({
                                                    id: Date.now(),
                                                          name: name.trim(),
                                                                tag: tag.trim().toUpperCase().slice(0, 6),
                                                                      logo,
                                                                            type,
                                                                                  maxMembers: type === "Squad" ? 5 : 8,
                                                                                        bio: bio.trim(),
                                                                                              leader: me.name,
                                                                                                    leaderUid: me.uid || "",
                                                                                                          members: [{ ...me, role, isLeader: true }],
                                                                                                                reqs: [],
                                                                                                                      invites: [],
                                                                                                                          } as Team);
                                                                                                                              setName(""); setTag(""); setLogo(""); setBio("");
                                                                                                                                }

                                                                                                                                  return (
                                                                                                                                      <div className="guide-card">
                                                                                                                                            <h2 className="guide-title">Create Team</h2>
                                                                                                                                                  <div style={{ display: "grid", gap: 8, marginTop: 8 }}>
                                                                                                                                                          <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 8 }}>
                                                                                                                                                                    <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Team Name" />
                                                                                                                                                                              <input value={tag} onChange={(e) => setTag(e.target.value)} placeholder="Tag (VNX)" maxLength={6} />
                                                                                                                                                                                      </div>
                                                                                                                                                                                              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                                                                                                                                                                                                        <select value={type} onChange={(e) => setType(e.target.value as TeamType)}>
                                                                                                                                                                                                                    <option value="Squad">Squad (Max 5)</option>
                                                                                                                                                                                                                                <option value="Roster">Roster (Max 8)</option>
                                                                                                                                                                                                                                          </select>
                                                                                                                                                                                                                                                    <select value={role} onChange={(e) => setRole(e.target.value as PlayerRole)}>
                                                                                                                                                                                                                                                                {ROLES.map((r) => <option key={r} value={r}>My Role: {r}</option>)}
                                                                                                                                                                                                                                                                          </select>
                                                                                                                                                                                                                                                                                  </div>
                                                                                                                                                                                                                                                                                          <input value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Team Bio (e.g. Need Supporter)" />
                                                                                                                                                                                                                                                                                                  <label className="logout-btn" style={{ textAlign: "center", cursor: "pointer" }}>
                                                                                                                                                                                                                                                                                                            {logo ? "Logo Selected ✓" : "Upload Team Logo"}
                                                                                                                                                                                                                                                                                                                      <input type="file" accept="image/*" onChange={pickLogo} hidden />
                                                                                                                                                                                                                                                                                                                              </label>
                                                                                                                                                                                                                                                                                                                                      <button type="button" className="button-submit" onClick={submit}>Make Team</button>
                                                                                                                                                                                                                                                                                                                                            </div>
                                                                                                                                                                                                                                                                                                                                                </div>
                                                                                                                                                                                                                                                                                                                                                  );
                                                                                                                                                                                                                                                                                                                                                  }