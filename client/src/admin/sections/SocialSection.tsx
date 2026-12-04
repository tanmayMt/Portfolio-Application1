import { newItemId } from "../../utils/ids";
import ListCrudSection from "./ListCrudSection";
import type { SocialLink } from "../../types/content";

const ICONS: SocialLink["icon"][] = ["linkedin", "github", "gmail", "phone", "instagram", "leetcode"];

export default function SocialSection() {
  return (
    <ListCrudSection
      listKey="socialLinks"
      title="Links"
      getLabel={(item) => `${(item as SocialLink).icon} — ${(item as SocialLink).link}`}
      createEmpty={() => ({
        id: newItemId("social"),
        icon: "github",
        link: "https://",
      })}
      renderFields={(item, setItem) => {
        const social = item as SocialLink;
        return (
          <>
            <label className="text-xs text-[var(--admin-muted)]">Icon</label>
            <select
              className="admin-input"
              value={social.icon}
              onChange={(e) => setItem({ ...social, icon: e.target.value as SocialLink["icon"] })}
            >
              {ICONS.map((icon) => (
                <option key={icon} value={icon}>
                  {icon}
                </option>
              ))}
            </select>
            <label className="text-xs text-[var(--admin-muted)]">URL</label>
            <input
              className="admin-input"
              value={social.link}
              onChange={(e) => setItem({ ...social, link: e.target.value })}
            />
            <label className="flex gap-2 text-sm items-center">
              <input
                type="checkbox"
                checked={!!social.hidden}
                onChange={(e) => setItem({ ...social, hidden: e.target.checked })}
              />
              Hidden on public site
            </label>
          </>
        );
      }}
    />
  );
}