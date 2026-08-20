"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";

export type FormActionState = { error?: string } | undefined;

function toNumber(value: FormDataEntryValue | null, fallback = 0) {
  const parsed = parseFloat(String(value ?? ""));
  return Number.isFinite(parsed) ? parsed : fallback;
}

function required(value: FormDataEntryValue | null, field: string) {
  const str = String(value ?? "").trim();
  if (!str) throw new Error(`${field} wajib diisi.`);
  return str;
}

export async function addAsset(
  _prevState: FormActionState,
  formData: FormData
): Promise<FormActionState> {
  try {
    const category = required(formData.get("category"), "Kategori");
    const name = required(formData.get("name"), "Nama aset");
    const location = required(formData.get("location"), "Lokasi");
    const priceSource = String(formData.get("priceSource") ?? "manual");
    const ticker = String(formData.get("ticker") ?? "").trim() || null;
    const qty = toNumber(formData.get("qty"), 0);
    const manualPrice = toNumber(formData.get("manualPrice"), 0);

    if (priceSource === "api" && !ticker) {
      return { error: "Aset dengan harga otomatis butuh ticker." };
    }

    await prisma.asset.create({
      data: { category, name, location, priceSource, ticker, qty, manualPrice },
    });
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Gagal menambah aset." };
  }

  revalidatePath("/assets");
  revalidatePath("/");
  revalidatePath("/update");
}

export async function deleteAsset(id: string) {
  await prisma.asset.delete({ where: { id } });
  revalidatePath("/assets");
  revalidatePath("/");
  revalidatePath("/update");
}

export async function updateAssetDetails(
  _prevState: FormActionState,
  formData: FormData
): Promise<FormActionState> {
  try {
    const id = required(formData.get("id"), "id");
    const category = required(formData.get("category"), "Kategori");
    const name = required(formData.get("name"), "Nama aset");
    const location = required(formData.get("location"), "Lokasi");
    const priceSource = String(formData.get("priceSource") ?? "manual");
    const ticker = String(formData.get("ticker") ?? "").trim() || null;

    if (priceSource === "api" && !ticker) {
      return { error: "Aset dengan harga otomatis butuh ticker." };
    }

    await prisma.asset.update({
      where: { id },
      data: { category, name, location, priceSource, ticker },
    });
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Gagal menyimpan." };
  }

  revalidatePath("/assets");
  revalidatePath("/");
  revalidatePath("/update");
}

export async function setGoal(
  _prevState: FormActionState,
  formData: FormData
): Promise<FormActionState> {
  const targetAmount = toNumber(formData.get("targetAmount"), 0);
  if (targetAmount <= 0) {
    return { error: "Target harus lebih dari 0." };
  }

  const existing = await prisma.goal.findFirst();
  if (existing) {
    await prisma.goal.update({ where: { id: existing.id }, data: { targetAmount } });
  } else {
    await prisma.goal.create({ data: { targetAmount } });
  }

  revalidatePath("/assets");
  revalidatePath("/");
}
