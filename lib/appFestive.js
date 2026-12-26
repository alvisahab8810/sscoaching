import AppFestive from "@/models/AppFestive";

export async function getFestive() {
  let doc = await AppFestive.findById("main").lean();
  if (!doc) doc = (await AppFestive.create({ _id: "main" })).toObject();
  return doc;
}

export function festiveStatus(doc) {
  const endsAt = doc.christmasEndsAt ? new Date(doc.christmasEndsAt) : null;
  const christmas = !!doc.christmasEnabled && (!endsAt || Date.now() < endsAt.getTime());
  return { christmas, christmasEnabled: !!doc.christmasEnabled, christmasEndsAt: endsAt };
}
