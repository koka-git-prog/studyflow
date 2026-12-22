"use client";

import {
  Camera,
  ExternalLink,
  ImagePlus,
  Loader2,
  LogOut,
  MessageSquareText,
  RotateCcw,
} from "lucide-react";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  useTransition,
  type ChangeEvent,
} from "react";
import { toast } from "sonner";

import { signOut } from "@/actions/auth";
import { removeUserAvatar, updateUserAvatar } from "@/actions/profile";
import {
  AVATAR_ALLOWED_MIME_TYPES,
  AVATAR_MAX_FILE_SIZE_BYTES,
  CONTACT_FORM_URL,
} from "@/lib/constants";

interface UserAccountMenuProps {
  displayName: string;
  email: string;
  avatarUrl: string | null;
}

const AVATAR_OUTPUT_SIZE_PX = 256;

/**
 * 表示名から1文字のイニシャルを取得する
 */
function getInitialCharacter(displayName: string, email: string): string {
  const trimmed = displayName.trim();
  if (trimmed.length > 0) {
    return Array.from(trimmed)[0].toUpperCase();
  }
  const emailTrimmed = email.trim();
  if (emailTrimmed.length > 0) {
    return Array.from(emailTrimmed)[0].toUpperCase();
  }
  return "U";
}

/**
 * 選択された画像ファイルをブラウザの Canvas で正方形（256x256px）にリサイズ・圧縮する
 */
async function resizeAvatarImage(file: File): Promise<File> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = AVATAR_OUTPUT_SIZE_PX;
        canvas.height = AVATAR_OUTPUT_SIZE_PX;

        const ctx = canvas.getContext("2d");
        if (!ctx) {
          URL.revokeObjectURL(objectUrl);
          resolve(file);
          return;
        }

        // 中央を正方形に切り抜いて描画
        const minSide = Math.min(img.width, img.height);
        const sx = Math.floor((img.width - minSide) / 2);
        const sy = Math.floor((img.height - minSide) / 2);

        ctx.drawImage(
          img,
          sx,
          sy,
          minSide,
          minSide,
          0,
          0,
          AVATAR_OUTPUT_SIZE_PX,
          AVATAR_OUTPUT_SIZE_PX
        );

        canvas.toBlob(
          (blob) => {
            URL.revokeObjectURL(objectUrl);
            if (!blob) {
              resolve(file);
              return;
            }
            const resizedFile = new File([blob], "avatar.webp", {
              type: "image/webp",
              lastModified: Date.now(),
            });
            resolve(resizedFile);
          },
          "image/webp",
          0.85
        );
      } catch (err) {
        URL.revokeObjectURL(objectUrl);
        reject(err);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("画像の読み込みに失敗しました。"));
    };

    img.src = objectUrl;
  });
}

/**
 * 右上ヘッダー用 Google風アカウントアイコンメニュー
 * アイコン表示・写真変更・質問/お問い合わせ導線・ログアウトを統合する
 */
export function UserAccountMenu({
  displayName,
  email,
  avatarUrl,
}: UserAccountMenuProps) {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isOpen, setIsOpen] = useState(false);
  const [currentAvatarUrl, setCurrentAvatarUrl] = useState<string | null>(
    avatarUrl
  );
  const [imageLoadFailed, setImageLoadFailed] = useState(false);
  const [isUploading, startUploadTransition] = useTransition();
  const [isSignOutPending, startSignOutTransition] = useTransition();

  useEffect(() => {
    setCurrentAvatarUrl(avatarUrl);
    setImageLoadFailed(false);
  }, [avatarUrl]);

  // メニュー外クリックおよび Escape キーで閉じる
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    function handleMouseDown(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleMouseDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleMouseDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const initialChar = getInitialCharacter(displayName, email);
  const hasValidAvatar = Boolean(currentAvatarUrl) && !imageLoadFailed;
  const isBusy = isUploading || isSignOutPending;

  function handleTriggerFileSelect() {
    if (isBusy) {
      return;
    }
    fileInputRef.current?.click();
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const selectedFile = event.target.files?.[0];
    // 同じファイルを再選択できるようリセット
    event.target.value = "";

    if (!selectedFile) {
      return;
    }

    if (
      !AVATAR_ALLOWED_MIME_TYPES.includes(
        selectedFile.type as (typeof AVATAR_ALLOWED_MIME_TYPES)[number]
      )
    ) {
      toast.error("JPEG / PNG / WebP 形式の画像を選択してください。");
      return;
    }

    startUploadTransition(async () => {
      try {
        const processedFile = await resizeAvatarImage(selectedFile);

        if (processedFile.size > AVATAR_MAX_FILE_SIZE_BYTES) {
          toast.error("画像サイズが大きすぎます。別の画像をお試しください。");
          return;
        }

        const formData = new FormData();
        formData.append("avatar", processedFile);

        const result = await updateUserAvatar(formData);
        if (!result.success) {
          toast.error(result.error);
          return;
        }

        setCurrentAvatarUrl(result.data.avatarUrl);
        setImageLoadFailed(false);
        toast.success("プロフィールアイコンを変更しました。");
        router.refresh();
      } catch {
        toast.error("画像の処理中にエラーが発生しました。");
      }
    });
  }

  function handleResetAvatar() {
    if (isBusy) {
      return;
    }

    startUploadTransition(async () => {
      const result = await removeUserAvatar();
      if (!result.success) {
        toast.error(result.error);
        return;
      }

      setCurrentAvatarUrl(null);
      setImageLoadFailed(false);
      toast.success("アイコンを初期状態に戻しました。");
      router.refresh();
    });
  }

  function handleSignOut() {
    startSignOutTransition(async () => {
      await signOut();
    });
  }

  return (
    <div ref={containerRef} className="relative">
      {/* 非表示の画像ファイル選択 input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileChange}
        className="hidden"
        aria-hidden="true"
      />

      {/* 右上ヘッダーの丸型アカウントアイコンボタン */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        aria-label={`${displayName} のアカウントメニューを開く`}
        className="group relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border-2 border-slate-200 bg-indigo-600 text-sm font-bold text-white shadow-xs transition-all hover:border-indigo-400 hover:ring-4 hover:ring-indigo-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
      >
        {hasValidAvatar && currentAvatarUrl ? (
          <img
            src={currentAvatarUrl}
            alt={`${displayName}のアイコン`}
            onError={() => setImageLoadFailed(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <span>{initialChar}</span>
        )}
      </button>

      {/* Googleアカウント風ポップオーバーメニュー */}
      {isOpen ? (
        <div
          role="menu"
          aria-label="アカウントメニュー"
          className="absolute right-0 z-50 mt-2 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl"
        >
          {/* 上部プロフィールカード領域 */}
          <div className="flex flex-col items-center bg-slate-50/80 px-5 pt-6 pb-5 text-center">
            <div className="relative">
              <button
                type="button"
                disabled={isBusy}
                onClick={handleTriggerFileSelect}
                title="アイコン写真を変更"
                className="group relative flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border-2 border-white bg-indigo-600 text-2xl font-bold text-white shadow-md transition-opacity hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:cursor-not-allowed"
              >
                {hasValidAvatar && currentAvatarUrl ? (
                  <img
                    src={currentAvatarUrl}
                    alt={`${displayName}のプロフィールアイコン`}
                    onError={() => setImageLoadFailed(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span>{initialChar}</span>
                )}

                {isUploading ? (
                  <div className="absolute inset-0 flex items-center justify-center bg-slate-900/50">
                    <Loader2 className="h-6 w-6 animate-spin text-white" />
                  </div>
                ) : null}
              </button>

              {/* 右下のカメラアイコンバッジ */}
              <button
                type="button"
                disabled={isBusy}
                onClick={handleTriggerFileSelect}
                aria-label="アイコン写真を変更"
                className="absolute right-0 bottom-0 flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm transition-colors hover:bg-indigo-50 hover:text-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:cursor-not-allowed"
              >
                <Camera className="h-3.5 w-3.5" />
              </button>
            </div>

            <p className="mt-3 max-w-full truncate text-base font-bold text-slate-900">
              {displayName}
            </p>
            {email ? (
              <p className="mt-0.5 max-w-full truncate text-sm text-slate-500">
                {email}
              </p>
            ) : null}
          </div>

          {/* アクションメニューリスト */}
          <div className="divide-y divide-slate-100 border-t border-slate-200">
            <div className="p-2">
              <button
                type="button"
                role="menuitem"
                disabled={isBusy}
                onClick={handleTriggerFileSelect}
                className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900 disabled:opacity-50"
              >
                {isUploading ? (
                  <Loader2 className="h-4 w-4 shrink-0 animate-spin text-indigo-600" />
                ) : (
                  <ImagePlus className="h-4 w-4 shrink-0 text-indigo-600" />
                )}
                <span>
                  {isUploading ? "画像をアップロード中..." : "アイコン写真を変更"}
                </span>
              </button>

              {hasValidAvatar ? (
                <button
                  type="button"
                  role="menuitem"
                  disabled={isBusy}
                  onClick={handleResetAvatar}
                  className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 disabled:opacity-50"
                >
                  <RotateCcw className="h-4 w-4 shrink-0 text-slate-500" />
                  <span>アイコンを初期状態に戻す</span>
                </button>
              ) : null}
            </div>

            {/* 質問・お問い合わせ導線（FIX-11） */}
            <div className="p-2">
              {CONTACT_FORM_URL ? (
                <a
                  href={CONTACT_FORM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  role="menuitem"
                  onClick={() => setIsOpen(false)}
                  className="flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900"
                >
                  <span className="flex items-center gap-3">
                    <MessageSquareText className="h-4 w-4 shrink-0 text-slate-500" />
                    <span>質問・お問い合わせ</span>
                  </span>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                </a>
              ) : (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setIsOpen(false);
                    toast.info(
                      "お問い合わせフォームを準備中です。環境変数 NEXT_PUBLIC_CONTACT_FORM_URL にフォームURLを設定すると有効になります。"
                    );
                  }}
                  className="flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900"
                >
                  <span className="flex items-center gap-3">
                    <MessageSquareText className="h-4 w-4 shrink-0 text-slate-500" />
                    <span>質問・お問い合わせ</span>
                  </span>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                </button>
              )}
            </div>

            {/* ログアウト */}
            <div className="p-2">
              <button
                type="button"
                role="menuitem"
                disabled={isBusy}
                onClick={handleSignOut}
                className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium text-red-600 transition-colors hover:bg-red-50 disabled:opacity-50"
              >
                {isSignOutPending ? (
                  <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
                ) : (
                  <LogOut className="h-4 w-4 shrink-0" />
                )}
                <span>ログアウト</span>
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}