import SubAdmin from "@/models/SubAdmin";
import Application from "@/models/onlineAdmission/Application";
import AssignState from "@/models/onlineAdmission/AssignState";

/**
 * Enquiry rotation for the online admission team only (the sales lead
 * rotation in lib/salesAssign.js is separate and untouched).
 *
 * New enquiries go to one team member until they have had a full batch
 * (10 by default), then the next person takes over. The team is every
 * active sub-admin the main admin added to the rotation, in the order they
 * were created.
 */

const STATE_ID = "main";

export async function loadAssignState() {
  const found = await AssignState.findById(STATE_ID).lean();
  if (found) return found;
  try {
    return (await AssignState.create({ _id: STATE_ID })).toObject();
  } catch {
    return AssignState.findById(STATE_ID).lean();
  }
}

export function rotationMembers() {
  return SubAdmin.find({ oaRotation: true, status: "active", permissions: "online-admissions" })
    .select("name createdAt")
    .sort({ createdAt: 1, _id: 1 })
    .lean();
}

async function pickTurn(state, members) {
  const size = state.batchSize || 10;
  const idx = members.findIndex((m) => String(m._id) === String(state.currentId));
  if (idx !== -1 && state.countInBatch < size) {
    return { person: members[idx], countInBatch: state.countInBatch + 1 };
  }
  let nextIdx = 0;
  if (idx !== -1) {
    nextIdx = (idx + 1) % members.length;
  } else if (state.currentId) {
    const gone = await SubAdmin.findById(state.currentId).select("createdAt").lean();
    if (gone) {
      const after = members.findIndex((m) => new Date(m.createdAt) > new Date(gone.createdAt));
      nextIdx = after === -1 ? 0 : after;
    }
  }
  return { person: members[nextIdx], countInBatch: 1 };
}

/** Who is taking enquiries now, how far into the batch, and who is next. Read-only. */
export async function describeRotation() {
  const [state, members] = await Promise.all([loadAssignState(), rotationMembers()]);
  const size = state.batchSize || 10;
  const idx = members.findIndex((m) => String(m._id) === String(state.currentId));
  let current = null;
  let next = null;
  if (members.length) {
    if (idx !== -1 && state.countInBatch < size) {
      current = { id: String(members[idx]._id), name: members[idx].name, count: state.countInBatch };
      next = members[(idx + 1) % members.length];
    } else {
      const turn = await pickTurn(state, members);
      current = { id: String(turn.person._id), name: turn.person.name, count: 0 };
      const at = members.findIndex((m) => String(m._id) === String(turn.person._id));
      next = members[(at + 1) % members.length];
    }
  }
  return {
    enabled: state.enabled,
    batchSize: size,
    members: members.length,
    current,
    next: next && members.length > 1 ? { id: String(next._id), name: next.name } : null,
  };
}

/**
 * Hands one new enquiry to whoever's turn it is. Never throws: the enquiry is
 * already saved and stays visible to the main admin if this fails.
 */
export async function autoAssignEnquiry(appId) {
  try {
    for (let attempt = 0; attempt < 5; attempt++) {
      const state = await loadAssignState();
      if (!state.enabled) return null;
      const members = await rotationMembers();
      if (!members.length) return null;
      const turn = await pickTurn(state, members);
      const write = await AssignState.updateOne(
        { _id: STATE_ID, version: state.version },
        { $set: { currentId: turn.person._id, countInBatch: turn.countInBatch }, $inc: { version: 1 } }
      );
      if (!write.modifiedCount) continue;
      await Application.updateOne(
        { _id: appId, "consultant.id": null },
        { $set: { consultant: { id: String(turn.person._id), name: turn.person.name } } }
      );
      return turn.person;
    }
  } catch (err) {
    console.error("[oaAssign] failed:", err.message);
  }
  return null;
}

/**
 * Rotation members only work their own files; the main admin and other
 * sub-admins with desk access see every file. Returns a Mongo filter.
 */
export async function staffScope(staff) {
  if (!staff || staff.isAdmin) return {};
  const me = await SubAdmin.findById(staff.id).select("oaRotation").lean();
  return me?.oaRotation ? { "consultant.id": String(staff.id) } : {};
}

/** True when the staff member may open this file. */
export async function canSeeFile(staff, app) {
  const scope = await staffScope(staff);
  return !scope["consultant.id"] || String(app?.consultant?.id || "") === scope["consultant.id"];
}
