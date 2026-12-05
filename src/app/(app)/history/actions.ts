"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";

export type ContributionFormState = { error?: string; ok?: boolean } | undefined;

export async function updateContribution(
  _prevState: ContributionFormState,
  formData: FormData
): Promise<ContributionFormState> {
  const id = String(formData.get("id") ?? "");
  const category = String(formData.get("category") ?? "").trim();
  const amount = parseFloat(String(formData.get("amount") ?? ""));
  const dateStr = String(formData.get("date") ?? "");
  const note = String(formData.get("note") ?? "").trim() || null;

  if (!id) return { error: "Data kontribusi gak valid." };
  if (!category) return { error: "Kategori wajib diisi." };
  if (!Number.isFinite(amount) || amount <= 0) {
    return { error: "Jumlah harus lebih dari 0." };
  }
  // <input type="date"> gives YYYY-MM-DD; pin to midday UTC so the stored
  // date doesn't slide to the previous day in UTC+7.
  const date = new Date(`${dateStr}T12:00:00Z`);
  if (Number.isNaN(date.getTime())) return { error: "Tanggal gak valid." };

  try {
    await prisma.contributionEntry.update({
      where: { id },
      data: { category, amount, date, note },
    });
  } catch {
    return { error: "Gagal menyimpan kontribusi." };
  }

  revalidatePath("/history");
  revalidatePath("/");
  return { ok: true };
}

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
