"use client";

import { useEffect, useState } from "react";
import { useAuthStore } from "@/store/auth";
import { useProjectStore, Project } from "@/store/project";
import { useI18n } from "@/lib/i18n";
import ProjectDetail from "./ProjectDetail";
import ThemeToggle from "./ThemeToggle";

export default function Dashboard() {
  const { user, logout } = useAuthStore();
  const { projects, loading, fetchProjects, createProject, deleteProject } = useProjectStore();
  const { t } = useI18n();

  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      await createProject(name, description);
      setName("");
      setDescription("");
      setShowCreate(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : t("dashboard.error"));
    }
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm(t("dashboard.delete.confirm"))) return;
    try {
      await deleteProject(id);
      if (selectedId === id) setSelectedId(null);
    } catch (err) {
      alert(err instanceof Error ? err.message : t("dashboard.delete.fail"));
    }
  };

  const selected = projects.find((p: Project) => p._id === selectedId);

  return (
    <div className="flex h-screen bg-ok-bg-primary text-ok-text-primary">
      {/* Sidebar */}
      <div className="w-72 border-r border-ok-border bg-ok-sidebar-bg flex flex-col">
        <div className="p-4 border-b border-ok-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img src="/logo.svg" alt="Oaskit" className="w-7 h-7" />
            <div>
              <h1 className="text-lg font-bold">Oaskit</h1>
              <p className="text-xs text-ok-text-tertiary">{user?.username}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <button
              onClick={logout}
              className="text-xs text-ok-text-tertiary hover:text-ok-text-primary transition"
            >
              {t("dashboard.logout")}
            </button>
          </div>
        </div>

        <div className="p-4">
          <button
            onClick={() => setShowCreate(!showCreate)}
            className="w-full py-2 bg-ok-accent hover:bg-ok-accent-hover text-ok-accent-text text-sm font-medium rounded-lg transition"
          >
            {t("dashboard.new.project")}
          </button>
        </div>

        {showCreate && (
          <form onSubmit={handleCreate} className="px-4 pb-4 space-y-2">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t("dashboard.project.name")}
              className="w-full px-3 py-2 bg-ok-bg-input border border-ok-border rounded-lg text-ok-text-primary text-sm focus:outline-none focus:border-ok-border-focus"
              required
            />
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t("dashboard.project.desc")}
              className="w-full px-3 py-2 bg-ok-bg-input border border-ok-border rounded-lg text-ok-text-primary text-sm focus:outline-none focus:border-ok-border-focus"
            />
            {error && <p className="text-ok-danger text-xs">{error}</p>}
            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 py-1.5 bg-ok-success hover:bg-ok-success-hover text-white text-sm rounded-lg transition"
              >
                {t("dashboard.create")}
              </button>
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="flex-1 py-1.5 bg-ok-bg-hover hover:bg-ok-bg-tertiary text-ok-text-secondary text-sm rounded-lg transition"
              >
                {t("dashboard.cancel")}
              </button>
            </div>
          </form>
        )}

        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <p className="p-4 text-ok-text-tertiary text-sm">{t("dashboard.loading")}</p>
          ) : projects.length === 0 ? (
            <p className="p-4 text-ok-text-tertiary text-sm">{t("dashboard.no.projects")}</p>
          ) : (
            projects.map((project: Project) => (
              <div
                key={project._id}
                onClick={() => setSelectedId(project._id)}
                className={`px-4 py-3 cursor-pointer border-b border-ok-border-light hover:bg-ok-bg-hover transition ${
                  selectedId === project._id ? "bg-ok-sidebar-active" : ""
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium truncate">{project.name}</span>
                  {project.owner._id === user?.id && (
                    <button
                      onClick={(e) => handleDelete(project._id, e)}
                      className="text-xs text-ok-text-disabled hover:text-ok-danger transition ml-2"
                    >
                      {t("dashboard.delete")}
                    </button>
                  )}
                </div>
                {project.description && (
                  <p className="text-xs text-ok-text-tertiary truncate mt-0.5">{project.description}</p>
                )}
                <p className="text-xs text-ok-text-disabled mt-1">
                  {project.members.length}{t("dashboard.members.count")} · {project.owner.username}
                </p>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Main */}
      <div className="flex-1 overflow-y-auto">
        {selected ? (
          <ProjectDetail project={selected} />
        ) : (
          <div className="flex items-center justify-center h-full text-ok-text-disabled">
            <p>{t("dashboard.select.project")}</p>
          </div>
        )}
      </div>
    </div>
  );
}
