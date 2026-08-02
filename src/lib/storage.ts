import { supabase } from "@/integrations/supabase/client";

/** One year — buckets are private, so we store a long-lived signed URL. */
const SIGNED_URL_TTL = 60 * 60 * 24 * 365;

/**
 * Uploads an image to a private Cloud storage bucket and returns a URL that can
 * be stored on the row and rendered directly in the storefront.
 */
export async function uploadImage(bucket: string, file: File, prefix = ""): Promise<string> {
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "jpg";
  const path = `${prefix}${crypto.randomUUID()}.${ext}`;

  const { error } = await supabase.storage.from(bucket).upload(path, file, {
    cacheControl: "31536000",
    upsert: false,
    contentType: file.type || undefined,
  });
  if (error) throw error;

  const { data, error: signError } = await supabase.storage
    .from(bucket)
    .createSignedUrl(path, SIGNED_URL_TTL);
  if (signError) throw signError;

  return data.signedUrl;
}
