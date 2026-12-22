"use server";

import { revalidatePath } from "next/cache";

import {
  AVATAR_ALLOWED_MIME_TYPES,
  AVATAR_BUCKET_NAME,
  AVATAR_MAX_FILE_SIZE_BYTES,
} from "@/lib/constants";
import { createClient } from "@/lib/supabase/server";
import type { ActionResult } from "@/types/action";

const ALLOWED_MIME_SET = new Set<string>(AVATAR_ALLOWED_MIME_TYPES);

/**
 * MIMEタイプから安全なファイル拡張子を返す
 */
function resolveExtensionFromMime(mimeType: string): string {
  switch (mimeType) {
    case "image/webp":
      return "webp";
    case "image/png":
      return "png";
    case "image/jpeg":
    default:
      return "jpg";
  }
}

/**
 * 公開URLから avatars バケット内のオブジェクトパスを抽出する
 */
function extractStorageObjectPath(publicUrl: string | null): string | null {
  if (!publicUrl) {
    return null;
  }
  const marker = `/storage/v1/object/public/${AVATAR_BUCKET_NAME}/`;
  const markerIndex = publicUrl.indexOf(marker);
  if (markerIndex === -1) {
    return null;
  }
  const rawPath = publicUrl.slice(markerIndex + marker.length).split("?")[0];
  return rawPath ? decodeURIComponent(rawPath) : null;
}

/**
 * プロフィールアイコン画像をアップロードし、profiles.avatar_url を更新する
 */
export async function updateUserAvatar(
  formData: FormData
): Promise<ActionResult<{ avatarUrl: string }>> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return {
        success: false,
        error: "認証セッションが切れました。再度ログインしてください。",
      };
    }

    const fileEntry = formData.get("avatar");
    if (!(fileEntry instanceof File) || fileEntry.size <= 0) {
      return {
        success: false,
        error: "画像ファイルが選択されていません。",
      };
    }

    if (fileEntry.size > AVATAR_MAX_FILE_SIZE_BYTES) {
      return {
        success: false,
        error: "画像サイズは 2MB 以下にしてください。",
      };
    }

    if (!ALLOWED_MIME_SET.has(fileEntry.type)) {
      return {
        success: false,
        error: "対応している画像形式は JPEG / PNG / WebP のみです。",
      };
    }

    // 既存アバターURLを取得（後続の不要ファイル削除用）
    const { data: existingProfile } = await supabase
      .from("profiles")
      .select("avatar_url")
      .eq("id", user.id)
      .maybeSingle();

    const oldObjectPath = extractStorageObjectPath(
      existingProfile?.avatar_url ?? null
    );

    const extension = resolveExtensionFromMime(fileEntry.type);
    const newObjectPath = `${user.id}/avatar-${Date.now()}.${extension}`;

    const { error: uploadError } = await supabase.storage
      .from(AVATAR_BUCKET_NAME)
      .upload(newObjectPath, fileEntry, {
        contentType: fileEntry.type,
        cacheControl: "3600",
        upsert: false,
      });

    if (uploadError) {
      console.error("[profile] Avatar upload failed:", uploadError.message);
      return {
        success: false,
        error:
          "画像のアップロードに失敗しました。時間をおいて再度お試しください。",
      };
    }

    const {
      data: { publicUrl },
    } = supabase.storage.from(AVATAR_BUCKET_NAME).getPublicUrl(newObjectPath);

    const { error: updateError } = await supabase
      .from("profiles")
      .update({
        avatar_url: publicUrl,
        updated_at: new Date().toISOString(),
      })
      .eq("id", user.id);

    if (updateError) {
      console.error("[profile] Profile update failed:", updateError.message);
      // DB更新失敗時はアップロード済みファイルをロールバック削除
      await supabase.storage.from(AVATAR_BUCKET_NAME).remove([newObjectPath]);
      return {
        success: false,
        error: "プロフィール情報の更新に失敗しました。",
      };
    }

    // 古いアバター画像が同じバケット内にあればクリーンアップ
    if (oldObjectPath && oldObjectPath.startsWith(`${user.id}/`)) {
      const { error: removeError } = await supabase.storage
        .from(AVATAR_BUCKET_NAME)
        .remove([oldObjectPath]);
      if (removeError) {
        console.warn(
          "[profile] Old avatar cleanup skipped:",
          removeError.message
        );
      }
    }

    revalidatePath("/", "layout");

    return {
      success: true,
      data: { avatarUrl: publicUrl },
    };
  } catch (err) {
    console.error("[profile] Unexpected error in updateUserAvatar:", err);
    return {
      success: false,
      error: "予期しないエラーが発生しました。再度お試しください。",
    };
  }
}

/**
 * 設定済みのプロフィールアイコン画像を削除し、初期アイコン（イニシャル表示）に戻す
 */
export async function removeUserAvatar(): Promise<ActionResult<null>> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return {
        success: false,
        error: "認証セッションが切れました。再度ログインしてください。",
      };
    }

    const { data: existingProfile } = await supabase
      .from("profiles")
      .select("avatar_url")
      .eq("id", user.id)
      .maybeSingle();

    const oldObjectPath = extractStorageObjectPath(
      existingProfile?.avatar_url ?? null
    );

    const { error: updateError } = await supabase
      .from("profiles")
      .update({
        avatar_url: null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", user.id);

    if (updateError) {
      console.error("[profile] Avatar reset failed:", updateError.message);
      return {
        success: false,
        error: "アイコンのリセットに失敗しました。",
      };
    }

    if (oldObjectPath && oldObjectPath.startsWith(`${user.id}/`)) {
      await supabase.storage.from(AVATAR_BUCKET_NAME).remove([oldObjectPath]);
    }

    revalidatePath("/", "layout");

    return {
      success: true,
      data: null,
    };
  } catch (err) {
    console.error("[profile] Unexpected error in removeUserAvatar:", err);
    return {
      success: false,
      error: "予期しないエラーが発生しました。再度お試しください。",
    };
  }
}