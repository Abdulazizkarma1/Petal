import { randomBytes, createHash } from "node:crypto";
import { writeFileSync, readFileSync } from "node:fs";

const env = new URL("../.env.local", import.meta.url);
const data = readFileSync(env, "utf8");
const previous = data.match(/^REGISTRATION_KEY=(.+)$/m)?.[1]?.trim();
const key = previous || randomBytes(32).toString("hex");
if (!previous) {
  const line = "REGISTRATION_KEY=" + key;
  writeFileSync(
    env,
    /^REGISTRATION_KEY=$/m.test(data)
      ? data.replace(/^REGISTRATION_KEY=$/m, line)
      : data + "\n" + line + "\n",
    { mode: 0o600 },
  );
}
const hash = createHash("sha256").update(key).digest("hex");
console.log(
  "insert into petal_private.registration(digest) values ('" +
    hash +
    "') on conflict do nothing;",
);
