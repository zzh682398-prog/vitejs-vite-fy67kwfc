export type UpdateCat = "Tournament" | "Team / Squad" | "System / App" | "Rule / Notice";

export type UpdateItem = {
  id: number;
    title: string;
      cat: UpdateCat;
        date: string;
          details: string;
            points: string[];
              pinned?: boolean;
                actionLabel?: string;
                  actionPage?: "profile" | "tournament" | "trading";
                  };

                  export const INITIAL_UPDATES: UpdateItem[] = [
                    {
                        id: 1,
                            title: "My Team & Squad Role System Live!",
                                cat: "Team / Squad",
                                    date: "24 Nov 2026",
                                        details: "Players can now create Squads or Rosters with up to 6 members and assign custom Free Fire roles.",
                                            points: [
                                                  "Supports Rusher, Sniper, Nader, and Supporter roles",
                                                        "Leaders can also set their own player role",
                                                              "Team Finding with search, slot filter, and join requests",
                                                                  ],
                                                                      pinned: true,
                                                                          actionLabel: "Go to Profile / Team",
                                                                              actionPage: "profile",
                                                                                },
                                                                                  {
                                                                                      id: 2,
                                                                                          title: "Daily Scrims & Paid Room Rules Updated",
                                                                                              cat: "Rule / Notice",
                                                                                                  date: "22 Nov 2026",
                                                                                                      details: "All participating squads must ensure their Free Fire UID (7–12 digits) is verified in Profile before joining.",
                                                                                                          points: [
                                                                                                                "No emulator or third-party panel allowed",
                                                                                                                      "Room ID & Password shared 10 minutes before match",
                                                                                                                          ],
                                                                                                                              actionLabel: "View Tournaments",
                                                                                                                                  actionPage: "tournament",
                                                                                                                                    },
                                                                                                                                      {
                                                                                                                                          id: 3,
                                                                                                                                              title: "Profile Social Links & Neon UI Upgrade",
                                                                                                                                                  cat: "System / App",
                                                                                                                                                      date: "20 Nov 2026",
                                                                                                                                                          details: "Connect your Facebook, Instagram, YouTube, and Discord directly on your player profile.",
                                                                                                                                                              points: [
                                                                                                                                                                    "Official platform logos added",
                                                                                                                                                                          "General & My Teams tab navigation introduced",
                                                                                                                                                                              ],
                                                                                                                                                                                },
                                                                                                                                                                                ];