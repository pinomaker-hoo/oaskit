"use client";

import { useState, useEffect } from "react";
import { useAuthStore } from "@/store/auth";
import { useProjectStore, Project } from "@/store/project";
import { useI18n } from "@/lib/i18n";

export default function ProjectDetail({ project }: { project: Project }) {
  const { user } = useAuthStore();
  const { updateProject, addMember, updateMember, removeMember, fetchProject } = useProjectStore();
  const { t, locale } = useI18n();

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(project.name);
  const [description, setDescription] = useState(project.description);
  const [newUsername, setNewUsername] = useState("");
  const [newRole, setNewRole] = useState("viewer");
  const [error, setError] = useState("");

  const isOwner = project.owner._id === user?.id;

  useEffect(() => {
    setName(project.name);
    setDescription(project.description);
    setEditing(false);
    setError("");
  }, [project._id, project.name, project.description]);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateProject(project._id, { name, description });
      setEditing(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : t("project.edit.fail"));
    }
  };

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      await addMember(project._id, newUsername, newRole);
      await fetchProject(project._id);
      setNewUsername("");
      setNewRole("viewer");
    } catch (err) {
      setError(err instanceof Error ? err.message : t("project.add.fail"));
    }
  };

  const handleRoleChange = async (username: string, role: string) => {
    try {
      await updateMember(project._id, username, role);
      await fetchProject(project._id);
    } catch (err) {
      alert(err instanceof Error ? err.message : t("project.role.change.fail"));
    }
  };

  const handleRemoveMember = async (username: string) => {
    if (!confirm(`${username} ${t("project.remove.confirm")}`)) return;
    try {
      await removeMember(project._id, username);
      await fetchProject(project._id);
    } catch (err) {
      alert(err instanceof Error ? err.message : t("project.remove.fail"));
    }
  };

  return (
    <div className="p-8 max-w-2xl">
      {/* Project Info */}
      <div className="mb-8">
        {editing ? (
          <form onSubmit={handleUpdate} className="space-y-3">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 bg-ok-bg-input border border-ok-border rounded-lg text-ok-text-primary text-lg font-bold focus:outline-none focus:border-ok-border-focus"
            />
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t("project.description")}
              className="w-full px-3 py-2 bg-ok-bg-input border border-ok-border rounded-lg text-sm text-ok-text-secondary focus:outline-none focus:border-ok-border-focus"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                className="px-4 py-1.5 bg-ok-accent hover:bg-ok-accent-hover text-ok-accent-text text-sm rounded-lg transition"
              >
                {t("project.save")}
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditing(false);
                  setName(project.name);
                  setDescription(project.description);
                }}
                className="px-4 py-1.5 bg-ok-bg-hover hover:bg-ok-bg-tertiary text-ok-text-secondary text-sm rounded-lg transition"
              >
                {t("project.cancel")}
              </button>
            </div>
          </form>
        ) : (
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-2xl font-bold">{project.name}</h2>
              {(isOwner ||
                project.members.some(
                  (m) => m.user._id === user?.id && m.role === "editor"
                )) && (
                <button
                  onClick={() => setEditing(true)}
                  className="text-xs text-ok-text-tertiary hover:text-ok-text-primary transition"
                >
                  {t("project.edit")}
                </button>
              )}
            </div>
            {project.description && (
              <p className="text-ok-text-secondary text-sm mt-1">{project.description}</p>
            )}
            <p className="text-xs text-ok-text-disabled mt-2">
              {t("project.created")}: {new Date(project.createdAt).toLocaleDateString(locale === "ko" ? "ko-KR" : "en-US")} · {t("project.owner")}:{" "}
              {project.owner.username}
            </p>
          </div>
        )}
      </div>

      {/* Members */}
      <div>
        <h3 className="text-lg font-semibold mb-4">{t("project.members")} ({project.members.length})</h3>

        {isOwner && (
          <form onSubmit={handleAddMember} className="flex gap-2 mb-4">
            <input
              type="text"
              value={newUsername}
              onChange={(e) => setNewUsername(e.target.value)}
              placeholder="username"
              className="flex-1 px-3 py-2 bg-ok-bg-input border border-ok-border rounded-lg text-ok-text-primary text-sm focus:outline-none focus:border-ok-border-focus"
              required
            />
            <select
              value={newRole}
              onChange={(e) => setNewRole(e.target.value)}
              className="px-3 py-2 bg-ok-bg-input border border-ok-border rounded-lg text-ok-text-primary text-sm focus:outline-none focus:border-ok-border-focus"
            >
              <option value="viewer">Viewer</option>
              <option value="editor">Editor</option>
            </select>
            <button
              type="submit"
              className="px-4 py-2 bg-ok-accent hover:bg-ok-accent-hover text-ok-accent-text text-sm rounded-lg transition"
            >
              {t("project.add")}
            </button>
          </form>
        )}

        {error && <p className="text-ok-danger text-sm mb-3">{error}</p>}

        <div className="space-y-2">
          {project.members.map((member) => (
            <div
              key={member.user._id}
              className="flex items-center justify-between px-4 py-3 bg-ok-bg-secondary border border-ok-border rounded-lg"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-ok-avatar-bg rounded-full flex items-center justify-center text-sm font-medium text-ok-text-primary">
                  {member.user.username[0].toUpperCase()}
                </div>
                <div>
                  <p className="text-sm font-medium">{member.user.username}</p>
                  <p className="text-xs text-ok-text-tertiary capitalize">{member.role}</p>
                </div>
              </div>

              {isOwner && member.role !== "owner" && (
                <div className="flex items-center gap-2">
                  <select
                    value={member.role}
                    onChange={(e) => handleRoleChange(member.user.username, e.target.value)}
                    className="px-2 py-1 bg-ok-bg-input border border-ok-border rounded text-xs text-ok-text-primary focus:outline-none"
                  >
                    <option value="editor">Editor</option>
                    <option value="viewer">Viewer</option>
                  </select>
                  <button
                    onClick={() => handleRemoveMember(member.user.username)}
                    className="text-xs text-ok-text-disabled hover:text-ok-danger transition"
                  >
                    {t("project.remove")}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
