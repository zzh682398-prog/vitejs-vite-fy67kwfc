export type PlayerRole = "IGL" | "Rusher" | "Sniper" | "Nader" | "Supporter" | "Sub";
export type TeamType = "Squad" | "Roster";
export const ROLES: PlayerRole[] = ["IGL", "Rusher", "Sniper", "Nader", "Supporter", "Sub"];

export type Member = {
  name: string;
    username: string;
      ign: string;
        uid: string;
          bio: string;
            role: PlayerRole;
              isLeader?: boolean;
              };

              export type Team = {
                id: number;
                  name: string;
                    tag?: string;
                      logo: string;
                        type: TeamType;
                          maxMembers?: number;
                            bio: string;
                              leader: string;
                                members: Member[];
                                  reqs: Member[];
                                    invites: string[];
                                    };