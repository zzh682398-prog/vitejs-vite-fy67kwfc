import { useState, type ChangeEvent } from "react";
import type { UserAcc } from "./HomeView";
import { compressLogo, ROLES } from "./teamMedia";
import type { Member, PlayerRole, Team, TeamType } from "./teamTypes";

export default function TeamCreateForm({
  user,
    teams,
      onCreated,
        onMsg,
        }: {
          user: UserAcc;
            teams: Team[];
              onCreated: (t: Team) => Promise<void>;
                onMsg: (m: string) => void;
                }) {
                  const [name, setName] = useState("");
                    const [tag, setTag] = useState("");
                      const [logo, setLogo] = useState("");
                        const [type, setType] = useState<TeamType>("Squad");
                          const [bio, setBio] = useState("");
                            const [ign, setIgn] = useState("");
                              const [uid, setUid] = useState("");
                                const [role, setRole] = useState<PlayerRole>("IGL");

                                  const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
                                      const file = e.target.files?.[0];
                                          if (!file) return;
                                              try {
                                                    setLogo(await compressLogo(file));
                                                          onMsg("লোগো অপ্টিমাইজ হয়েছে!");
                                                              } catch {
                                                                    onMsg("ছবি লোড করা যায়নি।");
                                                                        }
                                                                          };

                                                                            const submit = async () => {
                                                                                if (!name.trim() || !ign.trim()) return onMsg("টিমের নাম ও IGN দিন।");
                                                                                    if (teams.some((t) => t.name.trim().toLowerCase() === name.trim().toLowerCase())) {
                                                                                          return onMsg("এই নামের টিম আগেই আছে।");
                                                                                              }
                                                                                                  const leaderMember: Member = {
                                                                                                        name: user.name,
                                                                                                              username: user.username || user.name,
                                                                                                                    ign: ign.trim(),
                                                                                                                          uid: uid.trim(),
                                                                                                                                role,
                                                                                                                                      isLeader: true,
                                                                                                                                          };
                                                                                                                                              await onCreated({
                                                                                                                                                    id: Date.now(),
                                                                                                                                                          name: name.trim(),
                                                                                                                                                                tag: tag.trim().toUpperCase().slice(0, 6),
                                                                                                                                                                      logo,
                                                                                                                                                                            type,
                                                                                                                                                                                  maxMembers: type === "Squad" ? 5 : 8,
                                                                                                                                                                                        bio: bio.trim(),
                                                                                                                                                                                              leader: user.name,
                                                                                                                                                                                                    members: [leaderMember],
                                                                                                                                                                                                          reqs: [],
                                                                                                                                                                                                                invites: [],
                                                                                                                                                                                                                    });
                                                                                                                                                                                                                      };

                                                                                                                                                                                                                        return (
                                                                                                                                                                                                                            <div className="guide-card" style={{ display: "grid", gap: 8, fontSize: 12 }}>
                                                                                                                                                                                                                                  <b style={{ color: "#39ff14" }}>Create New Team</b>
                                                                                                                                                                                                                                        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 6 }}>
                                                                                                                                                                                                                                                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Team Name" />
                                                                                                                                                                                                                                                        <input value={tag} onChange={(e) => setTag(e.target.value)} placeholder="Tag" maxLength={6} />
                                                                                                                                                                                                                                                              </div>
                                                                                                                                                                                                                                                                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
                                                                                                                                                                                                                                                                            <select value={type} onChange={(e) => setType(e.target.value as TeamType)}>
                                                                                                                                                                                                                                                                                      <option value="Squad">Squad (Max 5)</option>
                                                                                                                                                                                                                                                                                                <option value="Roster">Roster (Max 8)</option>
                                                                                                                                                                                                                                                                                                        </select>
                                                                                                                                                                                                                                                                                                                <select value={role} onChange={(e) => setRole(e.target.value as PlayerRole)}>
                                                                                                                                                                                                                                                                                                                          {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                                                                                                                                                                                                                                                                                                                                  </select>
                                                                                                                                                                                                                                                                                                                                        </div>
                                                                                                                                                                                                                                                                                                                                              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
                                                                                                                                                                                                                                                                                                                                                      <input value={ign} onChange={(e) => setIgn(e.target.value)} placeholder="Your IGN" />
                                                                                                                                                                                                                                                                                                                                                              <input value={uid} onChange={(e) => setUid(e.target.value)} placeholder="FF UID" />
                                                                                                                                                                                                                                                                                                                                                                    </div>
                                                                                                                                                                                                                                                                                                                                                                          <input value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Team Bio" />
                                                                                                                                                                                                                                                                                                                                                                                <input type="file" accept="image/*" onChange={onFile} />
                                                                                                                                                                                                                                                                                                                                                                                      {logo && <img src={logo} alt="Preview" style={{ width: 42, height: 42, borderRadius: 8, objectFit: "cover" }} />}
                                                                                                                                                                                                                                                                                                                                                                                            <button type="button" className="button-submit" onClick={submit}>Create Team</button>
                                                                                                                                                                                                                                                                                                                                                                                                </div>
                                                                                                                                                                                                                                                                                                                                                                                                  );
                                                                                                                                                                                                                                                                                                                                                                                                  }