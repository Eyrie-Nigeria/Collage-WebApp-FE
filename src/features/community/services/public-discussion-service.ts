import type { PublicDiscussion } from "@/features/community/schemas/public-discussion-schema";

const slugSchema = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export async function getPublicDiscussion(
  slug: string,
): Promise<PublicDiscussion | null> {
  if (!slugSchema.test(slug)) {
    return null;
  }

  return null;
}
