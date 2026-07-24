import { prisma } from "@/lib/prisma";

const SETTINGS_ID = "singleton";

export async function getSiteSettings() {
  const settings = await prisma.siteSettings.findUnique({ where: { id: SETTINGS_ID } });
  return settings ?? { id: SETTINGS_ID, shopComingSoon: false };
}

export async function setShopComingSoon(shopComingSoon: boolean) {
  await prisma.siteSettings.upsert({
    where: { id: SETTINGS_ID },
    update: { shopComingSoon },
    create: { id: SETTINGS_ID, shopComingSoon },
  });
}
