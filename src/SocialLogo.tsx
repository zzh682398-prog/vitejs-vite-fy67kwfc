export type AppName = "Facebook" | "Instagram" | "YouTube" | "Discord";
const p: Record<AppName, [string, string]> = {
  Facebook: ["#1877F2", "M24 12.1C24 5.4 18.6 0 12 0S0 5.4 0 12.1c0 6 4.4 11 10.1 11.9v-8.4H7.1v-3.5h3V9.4c0-3 1.8-4.7 4.5-4.7 1.3 0 2.7.2 2.7.2v3h-1.5c-1.5 0-2 .9-2 1.9v2.3h3.3l-.5 3.5h-2.8V24C19.6 23.1 24 18.1 24 12.1z"],
    Instagram: ["#E4405F", "M12 2.2c3.2 0 3.6 0 4.9.1 3.3.1 4.8 1.7 4.9 4.9.1 1.3.1 1.6.1 4.8s0 3.6-.1 4.9c-.1 3.2-1.7 4.8-4.9 4.9-1.3.1-1.6.1-4.9.1s-3.6 0-4.9-.1c-3.3-.1-4.8-1.7-4.9-4.9-.1-1.3-.1-1.6-.1-4.9s0-3.6.1-4.9C2.4 3.9 3.9 2.4 7.2 2.2c1.3-.1 1.6-.1 4.8-.1zM12 5.8a6.2 6.2 0 1 0 0 12.4 6.2 6.2 0 0 0 0-12.4zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.4-11.9a1.4 1.4 0 1 0 0 2.9 1.4 1.4 0 0 0 0-2.9z"],
      YouTube: ["#FF0000", "M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2C0 8.1 0 12 0 12s0 3.9.5 5.8a3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1c.5-1.9.5-5.8.5-5.8s0-3.9-.5-5.8zM9.6 15.6V8.4l6.2 3.6-6.2 3.6z"],
        Discord: ["#5865F2", "M20.3 4.4a19.8 19.8 0 0 0-4.9-1.5l-.6 1.3a18.3 18.3 0 0 0-5.4 0l-.6-1.3A19.8 19.8 0 0 0 3.7 4.4C.5 9.1-.3 13.6.1 18.1a19.9 19.9 0 0 0 6 3l1.2-2a13.1 13.1 0 0 1-1.9-.9l.4-.3a13.4 13.4 0 0 0 12.1 0l.4.3a13.1 13.1 0 0 1-1.9.9l1.2 2a19.8 19.8 0 0 0 6-3c.5-5.2-.8-9.7-3.5-13.7zM8 15.3c-1.2 0-2.2-1.1-2.2-2.4S6.8 10.5 8 10.5s2.2 1.1 2.2 2.4S9.2 15.3 8 15.3zm8 0c-1.2 0-2.2-1.1-2.2-2.4s1-2.4 2.2-2.4 2.2 1.1 2.2 2.4-1 2.4-2.2 2.4z"],
        };

        export function SocialLogo({ app }: { app: AppName }) {
          const [c, d] = p[app];
            return <svg width="18" height="18" viewBox="0 0 24 24" fill={c} style={{ flexShrink: 0 }}><path d={d} /></svg>;
            }

            export function validSocial(app: AppName, v: string) {
              const x = v.trim();
                if (app === "Facebook") return /^https?:\/\/(www\.|m\.)?(facebook\.com|fb\.watch)\/.+/i.test(x);
                  if (app === "Instagram") return /^https?:\/\/(www\.)?instagram\.com\/[a-zA-Z0-9._]+\/?$/i.test(x) || /^@?[a-zA-Z0-9._]{1,30}$/.test(x);
                    if (app === "YouTube") return /^https?:\/\/(www\.|m\.)?(youtube\.com\/(@[a-zA-Z0-9._-]+|channel\/[a-zA-Z0-9_-]+)|youtu\.be\/[a-zA-Z0-9_-]+)\/?$/i.test(x) || /^@[a-zA-Z0-9._-]{3,30}$/.test(x);
                      return /^(https?:\/\/)?(www\.)?(discord\.gg|discord\.com\/invite)\/[a-zA-Z0-9-]+$/i.test(x) || /^[a-z0-9_.]{2,32}$/i.test(x);
                      }