"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";

export async function deleteSnapshot(id: string) {
  await prisma.netWorthSnapshot.delete({ where: { id } });
  revalidatePath("/history");
  revalidatePath("/");
}

export async function deleteContribution(id: string) {
  await prisma.contributionEntry.delete({ where: { id } });
  revalidatePath("/history");
  revalidatePath("/");
}

export async function deleteContributionsByCategory(category: string) {
  await prisma.contributionEntry.deleteMany({ where: { category } });
  revalidatePath("/history");
  revalidatePath("/");
}
