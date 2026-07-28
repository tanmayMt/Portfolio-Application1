import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useContent } from "../context/ContentContext";
import type {
  EducationItem,
  ExperienceItem,
  PortfolioContent,
  ProjectItem,
  SocialLink,
} from "../types/content";
import { fileToDataUrl } from "../utils/contentStore";
import { requestAdminOtp, verifyAdminOtp } from "../api/adminAuth";
import { resolveMedia, resolveResumeUrl } from "../utils/media";
import { resolveSkillLogo, SKILL_ICON_OPTIONS } from "../utils/skillIcons";
import { newTechnologyId } from "../utils/technologies";

const SOCIAL_ICONS: SocialLink["icon"][] = [
  "linkedin",
  "github",
  "gmail",
  "phone",
  "instagram",
  "leetcode",
];

const sectionBtn =
  "px-3 py-1.5 rounded text-sm border border-[#64FFDA55] text-[#64FFDA] hover:bg-[#64FFDA22]";
const inputCls =
  "w-full bg-[#0a192f] border border-[#64FFDA44] rounded px-3 py-2 text-sm text-white outline-none focus:border-[#64FFDA]";
const labelCls = "block text-xs text-[#8892b0] mb-1";
const cardCls = "border border-[#64FFDA33] rounded-xl p-4 bg-[#112240] space-y-3";

function Field({
  label,
  value,
  onChange,
  textarea,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  textarea?: boolean;
}) {
  return (
    <div>
      <label className={labelCls}>{label}</label>
      {textarea ? (
        <textarea
          className={`${inputCls} min-h-[90px]`}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <input
          className={inputCls}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
    </div>
  );
}

function csv(value: string[]): string {
  return value.join(", ");
}

function fromCsv(value: string): string[] {
  return value
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

async function onImagePick(
  file: File | undefined,
  apply: (dataUrl: string) => void,
  onError?: (message: string) => void
) {
  if (!file) return;
  if (!file.type.startsWith("image/")) {
    onError?.("Please upload an image file (PNG, JPG, etc.).");
    return;
  }
  if (file.size > 3 * 1024 * 1024) {
    onError?.("Image is too large. Maximum size is 3 MB.");
    return;
  }
  const dataUrl = await fileToDataUrl(file);
  apply(dataUrl);
}

const MAX_RESUME_BYTES = 8 * 1024 * 1024;

async function onPdfPick(
  file: File | undefined,
  apply: (dataUrl: string) => void,
  onError: (message: string) => void
) {
  if (!file) return;
  if (file.type !== "application/pdf") {
    onError("Please upload a PDF file.");
    return;
  }
  if (file.size > MAX_RESUME_BYTES) {
    onError("PDF is too large. Maximum size is 8 MB.");
    return;
  }
  const dataUrl = await fileToDataUrl(file);
  apply(dataUrl);
}

const AdminPage = () => {
  const { content, updateContent, restoreDefaults, loggedIn, completeLogin, logout } =
    useContent();
  const [draft, setDraft] = useState<PortfolioContent>(content);
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [challengeId, setChallengeId] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpEmail, setOtpEmail] = useState("");
  const [sendingOtp, setSendingOtp] = useState(false);
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [tab, setTab] = useState<
    "info" | "projects" | "technologies" | "experience" | "education" | "social" | "slugs"
  >("info");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setDraft(content);
  }, [content]);

  const save = () => {
    updateContent(draft);
    setMessage("Saved. Portfolio content updated in this browser.");
    setError("");
  };

  const reset = () => {
    if (!window.confirm("Reset all content to defaults?")) return;
    restoreDefaults();
    setMessage("Restored defaults.");
  };

  if (!loggedIn) {
    const handleSendOtp = async () => {
      if (!password.trim()) {
        setError("Enter your admin password first.");
        return;
      }
      setSendingOtp(true);
      setError("");
      setMessage("");
      try {
        const data = await requestAdminOtp(password);
        if (data.success && data.challengeId) {
          setChallengeId(data.challengeId);
          setOtpSent(true);
          setOtp("");
          setOtpEmail(data.message.replace(/^OTP sent to /i, "") || "your email");
          setMessage(data.message);
        } else {
          setError(data.message || "Could not send OTP.");
        }
      } catch (err: unknown) {
        const axiosErr = err as { response?: { data?: { message?: string } } };
        setError(axiosErr.response?.data?.message || "Failed to send OTP. Is the server running?");
      } finally {
        setSendingOtp(false);
      }
    };

    const handleVerifyOtp = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!challengeId || !otp.trim()) {
        setError("Enter the OTP from your email.");
        return;
      }
      setVerifyingOtp(true);
      setError("");
      try {
        const data = await verifyAdminOtp(challengeId, otp.trim());
        if (data.success) {
          completeLogin();
          setPassword("");
          setOtp("");
          setChallengeId("");
          setOtpSent(false);
          setMessage("");
        } else {
          setError(data.message || "OTP verification failed.");
        }
      } catch (err: unknown) {
        const axiosErr = err as { response?: { data?: { message?: string } } };
        setError(axiosErr.response?.data?.message || "OTP verification failed.");
      } finally {
        setVerifyingOtp(false);
      }
    };

    return (
      <div className="min-h-screen bg-[#0a192f] text-white font-mono flex items-center justify-center p-6">
        <div className={`${cardCls} w-full max-w-md space-y-4`}>
          <h1 className="text-2xl text-[#64FFDA] font-bold">Portfolio Admin</h1>
          <p className="text-sm text-[#8892b0]">
            Enter your password, then verify the OTP sent to your email before login.
          </p>

          <Field label="Password" value={password} onChange={setPassword} />

          {!otpSent ? (
            <button
              type="button"
              disabled={sendingOtp}
              onClick={handleSendOtp}
              className="w-full py-2 rounded bg-[#64FFDA] text-[#0a192f] font-bold disabled:opacity-60"
            >
              {sendingOtp ? "Sending OTP…" : "Send OTP to email"}
            </button>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-3">
              <p className="text-sm text-[#64FFDA]">
                OTP sent to {otpEmail || "tanmoy587d@gmail.com"}. Check your inbox.
              </p>
              <Field label="OTP" value={otp} onChange={setOtp} />
              <button
                type="submit"
                disabled={verifyingOtp}
                className="w-full py-2 rounded bg-[#64FFDA] text-[#0a192f] font-bold disabled:opacity-60"
              >
                {verifyingOtp ? "Verifying…" : "Verify OTP & Login"}
              </button>
              <button
                type="button"
                className={`${sectionBtn} w-full`}
                disabled={sendingOtp}
                onClick={handleSendOtp}
              >
                Resend OTP
              </button>
            </form>
          )}

          {message && <p className="text-[#64FFDA] text-sm">{message}</p>}
          {error && <p className="text-red-400 text-sm">{error}</p>}

          <Link to="/" className="text-sm text-[#8892b0] hover:text-[#64FFDA] block text-center">
            ← Back to site
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a192f] text-white font-mono p-4 md:p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl text-[#64FFDA] font-bold">Content Admin</h1>
            <p className="text-sm text-[#8892b0]">Manage all portfolio information (no database).</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/" className={sectionBtn}>
              View site
            </Link>
            <button type="button" className={sectionBtn} onClick={save}>
              Save changes
            </button>
            <button type="button" className={sectionBtn} onClick={reset}>
              Reset defaults
            </button>
            <button type="button" className={sectionBtn} onClick={logout}>
              Logout
            </button>
          </div>
        </div>

        {message && <p className="text-[#64FFDA] text-sm">{message}</p>}
        {error && <p className="text-red-400 text-sm">{error}</p>}

        <div className="flex flex-wrap gap-2">
          {(
            [
              "info",
              "projects",
              "technologies",
              "experience",
              "education",
              "social",
              "slugs",
            ] as const
          ).map((t) => (
            <button
              key={t}
              type="button"
              className={`${sectionBtn} ${tab === t ? "bg-[#64FFDA33]" : ""}`}
              onClick={() => setTab(t)}
            >
              {t}
            </button>
          ))}
        </div>

        {tab === "info" && (
          <div className={cardCls}>
            <Field
              label="Name"
              value={draft.info.name}
              onChange={(v) => setDraft({ ...draft, info: { ...draft.info, name: v } })}
            />
            <Field
              label="Email (shown on Mail bar)"
              value={draft.info.email}
              onChange={(v) => setDraft({ ...draft, info: { ...draft.info, email: v } })}
            />
            <Field
              label="Stack (comma-separated)"
              value={csv(draft.info.stack)}
              onChange={(v) =>
                setDraft({ ...draft, info: { ...draft.info, stack: fromCsv(v) } })
              }
            />
            <Field
              label="Bio"
              textarea
              value={draft.info.bio}
              onChange={(v) => setDraft({ ...draft, info: { ...draft.info, bio: v } })}
            />

            <div className="border border-[#64FFDA33] rounded-lg p-4 space-y-3">
              <h3 className="text-[#64FFDA] font-semibold">Profile photo</h3>
              <p className="text-xs text-[#8892b0]">
                Upload a new image to replace the photo on the About section.
              </p>
              <div className="flex flex-wrap items-center gap-4">
                <img
                  src={resolveMedia(draft.info.profileImage)}
                  alt="profile preview"
                  className="w-24 h-24 rounded-full object-cover border border-[#64FFDA55]"
                />
                <div className="space-y-2">
                  <span className="text-sm text-white block">
                    {draft.info.profileImage.startsWith("data:")
                      ? "Custom uploaded photo"
                      : `Default: ${draft.info.profileImage}`}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    className="text-sm text-[#8892b0]"
                    onChange={(e) => {
                      const input = e.target;
                      onImagePick(
                        input.files?.[0],
                        (dataUrl) => {
                          setDraft({
                            ...draft,
                            info: { ...draft.info, profileImage: dataUrl },
                          });
                          setMessage("Profile photo updated. Click Save changes to apply.");
                          setError("");
                        },
                        (msg) => {
                          setError(msg);
                          setMessage("");
                        }
                      ).finally(() => {
                        input.value = "";
                      });
                    }}
                  />
                  <button
                    type="button"
                    className={sectionBtn}
                    onClick={() =>
                      setDraft({
                        ...draft,
                        info: { ...draft.info, profileImage: "profile" },
                      })
                    }
                  >
                    Use default photo
                  </button>
                </div>
              </div>
            </div>

            <div className="border border-[#64FFDA33] rounded-lg p-4 space-y-3">
              <h3 className="text-[#64FFDA] font-semibold">CV / Resume (PDF)</h3>
              <p className="text-xs text-[#8892b0]">
                Upload a new PDF to replace the resume used for Check Resume and Download.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-sm text-white">
                  {draft.info.resumeUrl.startsWith("data:")
                    ? "Custom uploaded PDF"
                    : `Default: ${draft.info.resumeUrl}`}
                </span>
                <a
                  href={resolveResumeUrl(draft.info.resumeUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${sectionBtn} !no-underline`}
                >
                  Preview current CV
                </a>
                <button
                  type="button"
                  className={sectionBtn}
                  onClick={() =>
                    setDraft({
                      ...draft,
                      info: { ...draft.info, resumeUrl: "Resume.pdf" },
                    })
                  }
                >
                  Use default Resume.pdf
                </button>
              </div>
              <input
                type="file"
                accept="application/pdf,.pdf"
                className="text-sm text-[#8892b0]"
                onChange={(e) => {
                  const input = e.target;
                  onPdfPick(
                    input.files?.[0],
                    (dataUrl) => {
                      setDraft({
                        ...draft,
                        info: { ...draft.info, resumeUrl: dataUrl },
                      });
                      setMessage("CV uploaded. Click Save changes to apply on the site.");
                      setError("");
                    },
                    (msg) => {
                      setError(msg);
                      setMessage("");
                    }
                  ).finally(() => {
                    input.value = "";
                  });
                }}
              />
            </div>
          </div>
        )}

        {tab === "projects" && (
          <div className="space-y-4">
            <button
              type="button"
              className={sectionBtn}
              onClick={() =>
                setDraft({
                  ...draft,
                  projects: [
                    ...draft.projects,
                    {
                      title: "New Project",
                      desc: "",
                      image: "Portfolio",
                      live: false,
                      technologies: [],
                      link: "",
                      github: "",
                    },
                  ],
                })
              }
            >
              + Add project
            </button>
            {draft.projects.map((project, index) => (
              <div key={index} className={cardCls}>
                <div className="flex justify-between items-center">
                  <h3 className="text-[#64FFDA]">Project #{index + 1}</h3>
                  <button
                    type="button"
                    className="text-red-400 text-sm"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        projects: draft.projects.filter((_, i) => i !== index),
                      })
                    }
                  >
                    Delete
                  </button>
                </div>
                <Field
                  label="Title"
                  value={project.title}
                  onChange={(v) => {
                    const projects = [...draft.projects];
                    projects[index] = { ...project, title: v };
                    setDraft({ ...draft, projects });
                  }}
                />
                <Field
                  label="Description"
                  textarea
                  value={project.desc}
                  onChange={(v) => {
                    const projects = [...draft.projects];
                    projects[index] = { ...project, desc: v };
                    setDraft({ ...draft, projects });
                  }}
                />
                <Field
                  label="Technologies (comma-separated)"
                  value={csv(project.technologies)}
                  onChange={(v) => {
                    const projects = [...draft.projects];
                    projects[index] = { ...project, technologies: fromCsv(v) };
                    setDraft({ ...draft, projects });
                  }}
                />
                <Field
                  label="Live link"
                  value={project.link}
                  onChange={(v) => {
                    const projects = [...draft.projects];
                    projects[index] = { ...project, link: v };
                    setDraft({ ...draft, projects });
                  }}
                />
                <Field
                  label="GitHub"
                  value={project.github}
                  onChange={(v) => {
                    const projects = [...draft.projects];
                    projects[index] = { ...project, github: v };
                    setDraft({ ...draft, projects });
                  }}
                />
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={project.live}
                    onChange={(e) => {
                      const projects = [...draft.projects];
                      projects[index] = { ...project, live: e.target.checked };
                      setDraft({ ...draft, projects });
                    }}
                  />
                  Live badge
                </label>
                <div>
                  <label className={labelCls}>Image</label>
                  <div className="flex items-center gap-4">
                    <img
                      src={resolveMedia(project.image)}
                      alt={project.title}
                      className="w-24 h-16 object-cover rounded border border-[#64FFDA55]"
                    />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) =>
                        onImagePick(e.target.files?.[0], (dataUrl) => {
                          const projects: ProjectItem[] = [...draft.projects];
                          projects[index] = { ...project, image: dataUrl };
                          setDraft({ ...draft, projects });
                        })
                      }
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === "technologies" && (
          <div className="space-y-4">
            <button
              type="button"
              className={sectionBtn}
              onClick={() =>
                setDraft({
                  ...draft,
                  technologies: [
                    ...draft.technologies,
                    {
                      id: newTechnologyId(),
                      name: "New Technology",
                      logo: "",
                      category: "Tools",
                      displayOrder:
                        draft.technologies.reduce(
                          (max, t) => Math.max(max, t.displayOrder),
                          0
                        ) + 1,
                      active: true,
                      link: "",
                    },
                  ],
                })
              }
            >
              + Add technology
            </button>
            {draft.technologies
              .sort((a, b) => a.displayOrder - b.displayOrder)
              .map((tech) => {
                const index = draft.technologies.findIndex((t) => t.id === tech.id);
                return (
                  <div key={tech.id} className={cardCls}>
                    <div className="flex justify-between items-center">
                      <h3 className="text-[#64FFDA]">
                        {tech.name || "Technology"} #{index + 1}
                      </h3>
                      <button
                        type="button"
                        className="text-red-400 text-sm"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            technologies: draft.technologies.filter((t) => t.id !== tech.id),
                          })
                        }
                      >
                        Delete
                      </button>
                    </div>
                    <Field
                      label="Name"
                      value={tech.name}
                      onChange={(v) => {
                        const technologies = [...draft.technologies];
                        technologies[index] = { ...tech, name: v };
                        setDraft({ ...draft, technologies });
                      }}
                    />
                    <Field
                      label="Category"
                      value={tech.category}
                      onChange={(v) => {
                        const technologies = [...draft.technologies];
                        technologies[index] = { ...tech, category: v };
                        setDraft({ ...draft, technologies });
                      }}
                    />
                    <div>
                      <label className={labelCls}>Display order</label>
                      <input
                        type="number"
                        className={inputCls}
                        value={tech.displayOrder}
                        onChange={(e) => {
                          const technologies = [...draft.technologies];
                          technologies[index] = {
                            ...tech,
                            displayOrder: Number(e.target.value) || 0,
                          };
                          setDraft({ ...draft, technologies });
                        }}
                      />
                    </div>
                    <label className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={tech.active}
                        onChange={(e) => {
                          const technologies = [...draft.technologies];
                          technologies[index] = { ...tech, active: e.target.checked };
                          setDraft({ ...draft, technologies });
                        }}
                      />
                      Active (visible on site)
                    </label>
                    <Field
                      label="Link (optional)"
                      value={tech.link || ""}
                      onChange={(v) => {
                        const technologies = [...draft.technologies];
                        technologies[index] = { ...tech, link: v };
                        setDraft({ ...draft, technologies });
                      }}
                    />
                    <div>
                      <label className={labelCls}>Logo — bundled key or upload</label>
                      <select
                        className={`${inputCls} mb-2`}
                        value={
                          SKILL_ICON_OPTIONS.includes(tech.logo) ? tech.logo : ""
                        }
                        onChange={(e) => {
                          const technologies = [...draft.technologies];
                          technologies[index] = { ...tech, logo: e.target.value };
                          setDraft({ ...draft, technologies });
                        }}
                      >
                        <option value="">Custom / uploaded image</option>
                        {SKILL_ICON_OPTIONS.map((key) => (
                          <option key={key} value={key}>
                            {key}
                          </option>
                        ))}
                      </select>
                      <div className="flex items-center gap-4">
                        {tech.logo && (
                          <img
                            src={resolveSkillLogo(tech.logo)}
                            alt={tech.name}
                            className="w-12 h-12 object-contain border border-[#64FFDA55] rounded p-1 bg-[#0a192f]"
                          />
                        )}
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) =>
                            onImagePick(e.target.files?.[0], (dataUrl) => {
                              const technologies = [...draft.technologies];
                              technologies[index] = { ...tech, logo: dataUrl };
                              setDraft({ ...draft, technologies });
                            })
                          }
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>
        )}

        {tab === "experience" && (
          <div className="space-y-4">
            <button
              type="button"
              className={sectionBtn}
              onClick={() =>
                setDraft({
                  ...draft,
                  experience: [
                    ...draft.experience,
                    { role: "", company: "", date: "", desc: "", skills: [] },
                  ],
                })
              }
            >
              + Add experience
            </button>
            {draft.experience.map((item, index) => (
              <div key={index} className={cardCls}>
                <div className="flex justify-between">
                  <h3 className="text-[#64FFDA]">Experience #{index + 1}</h3>
                  <button
                    type="button"
                    className="text-red-400 text-sm"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        experience: draft.experience.filter((_, i) => i !== index),
                      })
                    }
                  >
                    Delete
                  </button>
                </div>
                <Field
                  label="Role"
                  value={item.role}
                  onChange={(v) => {
                    const experience: ExperienceItem[] = [...draft.experience];
                    experience[index] = { ...item, role: v };
                    setDraft({ ...draft, experience });
                  }}
                />
                <Field
                  label="Company"
                  value={item.company}
                  onChange={(v) => {
                    const experience: ExperienceItem[] = [...draft.experience];
                    experience[index] = { ...item, company: v };
                    setDraft({ ...draft, experience });
                  }}
                />
                <Field
                  label="Date"
                  value={item.date}
                  onChange={(v) => {
                    const experience: ExperienceItem[] = [...draft.experience];
                    experience[index] = { ...item, date: v };
                    setDraft({ ...draft, experience });
                  }}
                />
                <Field
                  label="Description"
                  textarea
                  value={item.desc || ""}
                  onChange={(v) => {
                    const experience: ExperienceItem[] = [...draft.experience];
                    experience[index] = { ...item, desc: v };
                    setDraft({ ...draft, experience });
                  }}
                />
                <Field
                  label="Skills (comma-separated)"
                  value={csv(item.skills)}
                  onChange={(v) => {
                    const experience: ExperienceItem[] = [...draft.experience];
                    experience[index] = { ...item, skills: fromCsv(v) };
                    setDraft({ ...draft, experience });
                  }}
                />
              </div>
            ))}
          </div>
        )}

        {tab === "education" && (
          <div className="space-y-4">
            <button
              type="button"
              className={sectionBtn}
              onClick={() =>
                setDraft({
                  ...draft,
                  education: [
                    ...draft.education,
                    { degree: "", university: "", year: "", percentage: "", dgpa: "" },
                  ],
                })
              }
            >
              + Add education
            </button>
            {draft.education.map((item, index) => (
              <div key={index} className={cardCls}>
                <div className="flex justify-between">
                  <h3 className="text-[#64FFDA]">Education #{index + 1}</h3>
                  <button
                    type="button"
                    className="text-red-400 text-sm"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        education: draft.education.filter((_, i) => i !== index),
                      })
                    }
                  >
                    Delete
                  </button>
                </div>
                <Field
                  label="Degree"
                  value={item.degree}
                  onChange={(v) => {
                    const education: EducationItem[] = [...draft.education];
                    education[index] = { ...item, degree: v };
                    setDraft({ ...draft, education });
                  }}
                />
                <Field
                  label="University"
                  value={item.university}
                  onChange={(v) => {
                    const education: EducationItem[] = [...draft.education];
                    education[index] = { ...item, university: v };
                    setDraft({ ...draft, education });
                  }}
                />
                <Field
                  label="Year"
                  value={item.year}
                  onChange={(v) => {
                    const education: EducationItem[] = [...draft.education];
                    education[index] = { ...item, year: v };
                    setDraft({ ...draft, education });
                  }}
                />
                <Field
                  label="DGPA"
                  value={item.dgpa || ""}
                  onChange={(v) => {
                    const education: EducationItem[] = [...draft.education];
                    education[index] = { ...item, dgpa: v };
                    setDraft({ ...draft, education });
                  }}
                />
                <Field
                  label="Percentage"
                  value={item.percentage || ""}
                  onChange={(v) => {
                    const education: EducationItem[] = [...draft.education];
                    education[index] = { ...item, percentage: v };
                    setDraft({ ...draft, education });
                  }}
                />
              </div>
            ))}
          </div>
        )}

        {tab === "social" && (
          <div className="space-y-4">
            <button
              type="button"
              className={sectionBtn}
              onClick={() =>
                setDraft({
                  ...draft,
                  socialLinks: [...draft.socialLinks, { link: "", icon: "github" }],
                })
              }
            >
              + Add social link
            </button>
            {draft.socialLinks.map((item, index) => (
              <div key={index} className={cardCls}>
                <div className="flex justify-between">
                  <h3 className="text-[#64FFDA]">Link #{index + 1}</h3>
                  <button
                    type="button"
                    className="text-red-400 text-sm"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        socialLinks: draft.socialLinks.filter((_, i) => i !== index),
                      })
                    }
                  >
                    Delete
                  </button>
                </div>
                <Field
                  label="URL"
                  value={item.link}
                  onChange={(v) => {
                    const socialLinks = [...draft.socialLinks];
                    socialLinks[index] = { ...item, link: v };
                    setDraft({ ...draft, socialLinks });
                  }}
                />
                <div>
                  <label className={labelCls}>Icon</label>
                  <select
                    className={inputCls}
                    value={item.icon}
                    onChange={(e) => {
                      const socialLinks = [...draft.socialLinks];
                      socialLinks[index] = {
                        ...item,
                        icon: e.target.value as SocialLink["icon"],
                      };
                      setDraft({ ...draft, socialLinks });
                    }}
                  >
                    {SOCIAL_ICONS.map((icon) => (
                      <option key={icon} value={icon}>
                        {icon}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === "slugs" && (
          <div className={cardCls}>
            <Field
              label="Icon cloud slugs (comma-separated)"
              textarea
              value={csv(draft.slugs)}
              onChange={(v) => setDraft({ ...draft, slugs: fromCsv(v) })}
            />
          </div>
        )}

        <button
          type="button"
          onClick={save}
          className="w-full py-3 rounded bg-[#64FFDA] text-[#0a192f] font-bold"
        >
          Save all changes
        </button>
      </div>
    </div>
  );
};

export default AdminPage;
