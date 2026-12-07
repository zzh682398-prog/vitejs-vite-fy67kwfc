export const MIN_DEPOSIT = 60;
export const MIN_WITHDRAW = 300;
export type PayMethod = "bKash" | "Nagad";
export type TxStatus = "Pending" | "Approved" | "Rejected";

export const WALLET_RULES: string[] = [
  "শুধুমাত্র Owner-এর অনুমোদিত bKash ও Nagad নাম্বারে Send Money করবেন; নাম্বার বদলালে History-তে রেকর্ড হবে।",
    `Minimum Deposit ৳${MIN_DEPOSIT}। সঠিক অ্যামাউন্ট পাঠিয়ে Transaction ID সাবমিট করুন; Mod/Owner Approve করলে ব্যালেন্সে যোগ হবে (একটি TrxID একবারই ব্যবহারযোগ্য)।`,
      `Minimum Withdrawal ৳${MIN_WITHDRAW}। নিজের সঠিক নাম্বার ও মেথড দিন; Mod/Owner যাচাইয়ের পর উইথড্র সম্পন্ন হবে।`,
        "সব Deposit, Withdraw ও Wallet Edit-এর লগ History-তে সংরক্ষিত থাকে; নিয়মবহির্ভূত রিকোয়েস্ট Reject করার অধিকার Mod/Owner সংরক্ষণ করেন।",
        ];

        function BkashSvg() {
          return (
              <svg width="20" height="20" viewBox="0 0 40 40" fill="none" aria-hidden="true">
                    <rect width="40" height="40" rx="10" fill="#E2136E" />
                          <path d="M8.5 11L22.5 14.2L18.2 21.8L8.5 11Z" fill="#FFFFFF" />
                                <path d="M23.2 14.5L32.5 16.5L26.2 23.2L19 21.8L23.2 14.5Z" fill="#FFCCE3" />
                                      <path d="M18.2 21.8L25.4 23.4L19.8 31L18.2 21.8Z" fill="#FFFFFF" />
                                            <path d="M25.4 23.4L28.5 28.2L22.2 27.6L25.4 23.4Z" fill="#FF99C8" />
                                                </svg>
                                                  );
                                                  }

                                                  function NagadSvg() {
                                                    return (
                                                        <svg width="20" height="20" viewBox="0 0 40 40" fill="none" aria-hidden="true">
                                                              <defs>
                                                                      <linearGradient id="ngSwirl" x1="5" y1="5" x2="35" y2="35" gradientUnits="userSpaceOnUse">
                                                                                <stop offset="0%" stopColor="#F6921E" />
                                                                                          <stop offset="55%" stopColor="#F15A24" />
                                                                                                    <stop offset="100%" stopColor="#ED1C24" />
                                                                                                            </linearGradient>
                                                                                                                  </defs>
                                                                                                                        <rect width="40" height="40" rx="10" fill="#FFFFFF" />
                                                                                                                              <path d="M20 7.5C13.1 7.5 7.5 13.1 7.5 20C7.5 26.9 13.1 32.5 20 32.5C25.8 32.5 30.6 28.6 32.1 23.2L25.8 21.6C24.9 24.4 22.7 26.2 20 26.2C16.5 26.2 13.8 23.5 13.8 20C13.8 16.5 16.5 13.8 20 13.8C22.4 13.8 24.5 15.1 25.5 17.1L31.4 14.2C29.2 10.2 24.9 7.5 20 7.5Z" fill="url(#ngSwirl)" />
                                                                                                                                    <path d="M19.5 11.5L28.5 8.5L26.8 16.2L19.5 11.5Z" fill="#F6921E" />
                                                                                                                                          <circle cx="20" cy="20" r="3.4" fill="#ED1C24" />
                                                                                                                                              </svg>
                                                                                                                                                );
                                                                                                                                                }

                                                                                                                                                export function MethodLogo({ method }: { method: PayMethod }) {
                                                                                                                                                  const bk = method === "bKash";
                                                                                                                                                    return (
                                                                                                                                                        <span style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "4px 10px", borderRadius: 999, fontWeight: 800, fontSize: 11, background: bk ? "rgba(226,19,110,0.18)" : "rgba(246,146,30,0.18)", border: `1px solid ${bk ? "#e2136e" : "#f6921e"}`, color: bk ? "#ff66a8" : "#ffb84d" }}>
                                                                                                                                                              {bk ? <BkashSvg /> : <NagadSvg />}
                                                                                                                                                                    <span>{method}</span>
                                                                                                                                                                        </span>
                                                                                                                                                                          );
                                                                                                                                                                          }