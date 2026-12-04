import { useRef, useState } from "react";
import { IconPhoto } from "@tabler/icons-react";
import { fileToDataUrl } from "../../utils/contentStore";

type Props = {
  label?: string;
  previewSrc?: string;
  onPick: (dataUrl: string) => void;
  maxMb?: number;
};

export default function ImageDropzone({ label = "Image", previewSrc, onPick, maxMb = 3 }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");

  const handleFile = async (file?: File) => {
    if (!file) return;
    setError("");
    if (!file.type.startsWith("image/")) {
      setError("Please upload an image file.");
      return;
    }
    if (file.size > maxMb * 1024 * 1024) {
      setError(`Image must be under ${maxMb} MB.`);
      return;
    }
    const dataUrl = await fileToDataUrl(file);
    onPick(dataUrl);
  };

  return (
    <div className="space-y-2">
      <div className="text-xs text-[var(--admin-muted)]">{label}</div>
      <div
        role="button"
        tabIndex={0}
        className="admin-card border-dashed p-4 flex items-center gap-4 cursor-pointer hover:border-[var(--admin-accent)]"
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => e.key === "Enter" && inputRef.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          void handleFile(e.dataTransfer.files?.[0]);
        }}
      >
        {previewSrc ? (
          <img src={previewSrc} alt="" className="w-20 h-14 object-cover rounded border border-[var(--admin-border)]" />
        ) : (
          <div className="w-20 h-14 flex items-center justify-center rounded bg-[#0f172a] text-[var(--admin-muted)]">
            <IconPhoto size={28} />
          </div>
        )}
        <div className="text-sm text-[var(--admin-muted)]">Drop image or click to upload</div>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          void handleFile(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  );
}