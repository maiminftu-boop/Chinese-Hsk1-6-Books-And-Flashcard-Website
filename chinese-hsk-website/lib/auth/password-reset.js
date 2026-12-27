import { createHash, randomBytes } from "node:crypto";
import { hashPassword } from "@/lib/auth/passwords";
import { getSupabaseAdmin } from "@/lib/db/supabase";

const VALID_MS = 30 * 60 * 1000;
export const INVALID_RESET_LINK = "This link has expired or was already used.";

// Throws when the table is missing or the database is down, before anything is
// said to the visitor and whether or not the account exists.
export async function clearExpiredResets() {
  const { error } = await getSupabaseAdmin()
    .from("password_resets")
    .delete()
    .lt("expires_at", new Date().toISOString());
  if (error) throw new Error(error.message);
}

// Returns null when no account uses this email.
export async function createPasswordReset(email) {
  const supabase = getSupabaseAdmin();
  const { data: user } = await supabase
    .from("users")
    .select("id, email")
    .eq("email", email)
    .maybeSingle();
  if (!user) return null;

  // Only a hash is stored, so a copy of the database cannot open an account.
  const token = randomBytes(32).toString("base64url");
  const { error } = await supabase.from("password_resets").insert([
    {
      token_hash: hashToken(token),
      user_id: user.id,
      expires_at: new Date(Date.now() + VALID_MS).toISOString(),
    },
  ]);
  if (error) throw new Error(error.message);
  return { email: user.email, token };
}

export async function resetPassword({ token, password }) {
  if (typeof token !== "string" || !/^[\w-]{43}$/.test(token)) {
    throw new Error(INVALID_RESET_LINK);
  }
  if (typeof password !== "string" || password.length < 8) {
    throw new Error("Password must be at least 8 characters.");
  }
  // Hash first: a password that cannot be used must not use up the link.
  const passwordHash = await hashPassword(password);

  const supabase = getSupabaseAdmin();
  // Deleting and reading in one step means two requests cannot share a link.
  const { data: reset, error } = await supabase
    .from("password_resets")
    .delete()
    .eq("token_hash", hashToken(token))
    .gt("expires_at", new Date().toISOString())
    .select("user_id")
    .maybeSingle();
  if (error) throw new Error("Database error.");
  if (!reset) throw new Error(INVALID_RESET_LINK);

  const { data: user } = await supabase
    .from("users")
    .select("token_version")
    .eq("id", reset.user_id)
    .maybeSingle();
  if (!user) throw new Error(INVALID_RESET_LINK);

  // A new token version signs out every device.
  const { error: updateError } = await supabase
    .from("users")
    .update({
      password_hash: passwordHash,
      token_version: Number(user.token_version || 1) + 1,
      updated_at: new Date().toISOString(),
    })
    .eq("id", reset.user_id);
  if (updateError) throw new Error("Database error.");
  await deleteResets(reset.user_id);
}

// Links sent earlier stop working once the password has changed.
export async function deleteResets(userId) {
  await getSupabaseAdmin()
    .from("password_resets")
    .delete()
    .eq("user_id", userId);
}

function hashToken(token) {
  return createHash("sha256").update(token).digest("hex");
}
