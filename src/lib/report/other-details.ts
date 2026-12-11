export const OTHER_DETAILS_MAX = 300;
export const OTHER_PREFIX = "Other: ";

export function otherReason(details: string) {
  return `${OTHER_PREFIX}${details}`;
}
