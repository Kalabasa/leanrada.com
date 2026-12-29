import { SubmitRequest } from "./main";

const BAD_HASHES = [
  "426c42b79be9028f3c5b8bf687b3fddb4144dcf8fb058e01d3893a9b93f6028e",
  "070210ba6396d1b80e446f410fb67f2481db3a09056c0d9ad78f8456b6feec14",
  "50504af1118da72a9a739cbc3fa9129811acd603d4c0f9f379de383888b347c5",
  "e6f968d67cd12b214befd1194308b8f7460e825dbb31d3f4987ad65c978563ab",
  "d6f4be7ce76eeb74f6f81f7b7c84e4cff209b735af675a0f2a91baa08514b4e7",
  "834021ab316cb4a5cb0dce2f58e5c06108be9d5ea7ce97ab1a46097e19606743",
  "762cc6f7be34ed0fcc84a7733a74f0046e8abe1f62b9f8e6cca9661b8d6a83c7",
  "f9ce862c4b7c512a001bf4f0ef73869294263ae5e4510059b67d18d29531f344",
  "139055b7532b58f530dc73dedcfd1c2b3ba612b67b8271a590664f2193c53286",
  "b0b329ee92d0d6484670b7c1355d0fc0b8a00334078cc3b5decb7d7086e08e14",
];

export function checkSpam(submitRequest: SubmitRequest): {
  isSpam: boolean;
  reason: string;
} {
  if (checkHoneypot(submitRequest)) {
    return {
      isSpam: true,
      reason: "honeypot",
    };
  }

  if (checkTimeSpent(submitRequest)) {
    return { isSpam: true, reason: "time spent" };
  }

  if (checkActionHash(submitRequest)) {
    return { isSpam: true, reason: "action hash" };
  }

  const spamText = findSpamText(submitRequest.text);
  if (spamText) {
    return {
      isSpam: true,
      reason: `text''${spamText}''`,
    };
  }

  return {
    isSpam: false,
    reason: "",
  };
}

function checkHoneypot(request: SubmitRequest): boolean {
  return !!request.website && request.website.trim().length > 0;
}

function checkTimeSpent(request: SubmitRequest): boolean {
  if (!request.timeSpentMs) return true;
  const timeSpentMsNum = Number(request.timeSpentMs);
  return isNaN(timeSpentMsNum) || timeSpentMsNum < 3000;
}

function checkActionHash(request: SubmitRequest): boolean {
  if (!request.actionHash) return true;
  return BAD_HASHES.includes(request.actionHash);
}

function findSpamText(text: string): string | null {
  const aHref = text.match(/<a\s+href/i);
  if (aHref) return aHref[0];

  // The new grift
  const gptDotCom = text.match(/gpt\w+\.com/i);
  if (gptDotCom) return gptDotCom.join(",");

  const httpsUrl = text.match(/https:\/\//i);
  if (httpsUrl) return httpsUrl[0];

  const mdash = text.match(/—/);
  if (mdash) return mdash[0];

  // Too many links!
  const urls = text.match(/https?:\/\//gi);
  if (urls && urls.length - 1 >= 2) return urls.join(",");

  return null;
}
