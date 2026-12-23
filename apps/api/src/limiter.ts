// SPDX-License-Identifier: Apache-2.0
/** Cloudflare's rate limiter. It is optional, so that the same app runs anywhere. */
export interface Limiter {
  limit(options: { key: string }): Promise<{ success: boolean }>;
}

/** One home network gets a whole block of IPv6 addresses (a /64), so the block counts as one. */
export const callerKey = (address: string | undefined): string => {
  if (!address?.includes(":")) return address ?? "unknown";
  const [head = "", tail] = address.split("::");
  const groups = head.split(":").filter(Boolean);
  const after = tail?.split(":").filter(Boolean) ?? [];
  const zeros = Array.from({ length: 8 - groups.length - after.length }, () => "0");
  return [...groups, ...zeros, ...after].slice(0, 4).join(":");
};

/** A limiter that fails must not take the service down with it, so then the request passes. */
export const isAllowed = async (limiter: Limiter | undefined, key: string): Promise<boolean> => {
  try {
    return (await limiter?.limit({ key }))?.success ?? true;
  } catch {
    return true;
  }
};
