import ImageDropzone from "../components/ImageDropzone";
import { useAdminDraft } from "../hooks/useAdminDraft";
import { csv, fromCsv } from "../utils/formHelpers";
import { fileToDataUrl } from "../../utils/contentStore";
import { resolveMedia, resolveResumeUrl } from "../../utils/media";

const MAX_RESUME_BYTES = 8 * 1024 * 1024;

export default function ProfileSection() {
  const { draft, setDraft } = useAdminDraft();
  const { info } = draft;

  return (
    <div className="max-w-2xl space-y-4 admin-card p-6">
      <label className="block text-xs text-[var(--admin-muted)]">Name</label>
      <input
        className="admin-input"
        value={info.name}
        onChange={(e) => setDraft({ ...draft, info: { ...info, name: e.target.value } })}
      />
      <label className="block text-xs text-[var(--admin-muted)]">Email</label>
      <input
        className="admin-input"
        value={info.email}
        onChange={(e) => setDraft({ ...draft, info: { ...info, email: e.target.value } })}
      />
      <label className="block text-xs text-[var(--admin-muted)]">Bio</label>
      <textarea
        className="admin-input min-h-[120px]"
        value={info.bio}
        onChange={(e) => setDraft({ ...draft, info: { ...info, bio: e.target.value } })}
      />
      <label className="block text-xs text-[var(--admin-muted)]">Stack titles (comma-separated)</label>
      <input
        className="admin-input"
        value={csv(info.stack)}
        onChange={(e) => setDraft({ ...draft, info: { ...info, stack: fromCsv(e.target.value) } })}
      />
      <ImageDropzone
        label="Profile photo"
        previewSrc={resolveMedia(info.profileImage)}
        onPick={(dataUrl) => setDraft({ ...draft, info: { ...info, profileImage: dataUrl } })}
      />
      <div className="space-y-2">
        <label className="block text-xs text-[var(--admin-muted)]">Resume / CV (PDF)</label>
        <a
          href={resolveResumeUrl(info.resumeUrl)}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm text-[var(--admin-accent)] underline"
        >
          Preview current CV
        </a>
        <input
          type="file"
          accept="application/pdf,.pdf"
          className="text-sm text-[var(--admin-muted)] block"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            if (file.type !== "application/pdf") return;
            if (file.size > MAX_RESUME_BYTES) return;
            void fileToDataUrl(file).then((dataUrl) =>
              setDraft({ ...draft, info: { ...info, resumeUrl: dataUrl } })
            );
            e.target.value = "";
          }}
        />
        <button
          type="button"
          className="admin-btn-ghost text-xs"
          onClick={() => setDraft({ ...draft, info: { ...info, resumeUrl: "Resume.pdf" } })}
        >
          Reset to default Resume.pdf
        </button>
      </div>
    </div>
  );
}