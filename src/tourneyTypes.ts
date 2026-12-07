export type ReqItem = {
    id: string;
      teamName: string;
        leader: string;
          players: string[];
            auto: boolean;
              feePaid: number;
              };

              export type Slot = {
                slotNo: number;
                  teamName: string;
                    leader: string;
                      players: string[];
                        auto: boolean;
                          feePaid?: number;
                            checkedIn?: boolean;
                            };

                            export type Tourney = {
                              id: number | string;
                                title: string;
                                  mode: string;
                                    fee: number;
                                      prize: string;
                                        maxSlots: number;
                                          time: string;
                                            roomId: string;
                                              roomPass: string;
                                                host: string;
                                                  slots: Slot[];
                                                    cancelRequests?: ReqItem[];
                                                      joinRequests?: ReqItem[];
                                                      };

                                                      export type FilterKey = "all" | "free" | "solo_duo" | "squad";
