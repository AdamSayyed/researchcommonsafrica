import { community } from "@/lib/community";
import { revalidatePath } from "next/cache";
import Submit from "./submit";
async function savePreference(form: FormData) {
  "use server";
  const { client, user } = await community();
  const { error } = await client
    .from("notification_preferences")
    .upsert({ user_id: user.id, email_enabled: form.has("email_enabled") });
  if (error) throw new Error("Unable to save email preference");
  revalidatePath("/notifications");
}
export default async function EmailPreferences() {
  const { client, user } = await community();
  const { data, error } = await client
    .from("notification_preferences")
    .select("email_enabled")
    .eq("user_id", user.id)
    .maybeSingle();
  if (error) throw new Error("Unable to load email preference");
  return (
    <form action={savePreference} className="card">
      <h2>Email notifications</h2>
      <label className="check">
        <input
          type="checkbox"
          name="email_enabled"
          defaultChecked={data?.email_enabled || false}
        />
        Email me when I receive a notification, once email delivery is
        available.
      </label>
      <p className="hint">
        Email delivery is not enabled yet. Your preference is saved for launch;
        notifications remain available here in the app. Emails will go to your
        private sign-in address. You can opt out here at any time.
      </p>
      <p className="hint">
        Saved preference: {data?.email_enabled ? "Opted in" : "Off"}
      </p>
      <Submit>Save email preference</Submit>
    </form>
  );
}
