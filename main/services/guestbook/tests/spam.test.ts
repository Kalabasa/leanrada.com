import { checkSpam } from "../spam";
import { createTest } from "./base";
const { assert, report } = createTest();

const common = {
  timeSpentMs: "4000",
  actionHash: "44d5ed8f7c9a915f6e0d544fcfeb52cc1214d2a35b1948b4521e684735568ca3",
  text: "Hello",
};

assert(
  "Having honeypot is spam",
  checkSpam({ ...common, website: "http://example.com" } as any).isSpam
);

assert(
  "Missing honeypot is not spam",
  !checkSpam({ ...common, website: "" } as any).isSpam
);

assert(
  "Fast submission is spam",
  checkSpam({ ...common, timeSpentMs: "2000" } as any).isSpam
);

assert(
  "Long time spent is not spam",
  !checkSpam({ ...common, timeSpentMs: "4000" } as any).isSpam
);

assert(
  "Detected website is spam",
  checkSpam({ ...common, text: "Visit gpt4geeks.com for great info" } as any)
    .isSpam
);

assert(
  "Single valid link is not spam",
  !checkSpam({ ...common, text: "Check out http://example.com" } as any).isSpam
);

assert(
  "Multiple spammy links are spam",
  checkSpam({
    ...common,
    text: "Visit gpt4geeks.com and chatgptguide.com",
  } as any).isSpam
);

assert(
  "Bad action hash is spam",
  checkSpam({
    ...common,
    actionHash:
      "b0b329ee92d0d6484670b7c1355d0fc0b8a00334078cc3b5decb7d7086e08e14",
  } as any).isSpam
);

assert("Good action hash is not spam", !checkSpam(common as any).isSpam);

assert(
  "Missing action hash is spam",
  checkSpam({ ...common, actionHash: undefined } as any).isSpam
);

report();
