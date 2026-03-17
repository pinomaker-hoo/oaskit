import { create } from "zustand";

interface Member {
  user: { _id: string; username: string };
  role: "owner" | "editor" | "viewer";
}

export interface Project {
  _id: string;
  name: string;
  description: string;
  owner: { _id: string; username: string };
  members: Member[];
  createdAt: string;
  updatedAt: string;
}

interface ProjectStore {
  projects: Project[];
  current: Project | null;
  loading: boolean;
  fetchProjects: () => Promise<void>;
  fetchProject: (id: string) => Promise<void>;
  createProject: (name: string, description: string) => Promise<void>;
  updateProject: (id: string, data: { name?: string; description?: string }) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  addMember: (projectId: string, username: string, role: string) => Promise<void>;
  updateMember: (projectId: string, username: string, role: string) => Promise<void>;
  removeMember: (projectId: string, username: string) => Promise<void>;
}

export const useProjectStore = create<ProjectStore>((set) => ({
  projects: [],
  current: null,
  loading: false,

  fetchProjects: async () => {
    set({ loading: true });
    const res = await fetch("/api/projects");
    const data = await res.json();
    set({ projects: data.projects || [], loading: false });
  },

  fetchProject: async (id) => {
    const res = await fetch(`/api/projects/${id}`);
    const data = await res.json();
    if (res.ok) set({ current: data.project });
  },

  createProject: async (name, description) => {
    const res = await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, description }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    set((state) => ({ projects: [data.project, ...state.projects] }));
  },

  updateProject: async (id, body) => {
    const res = await fetch(`/api/projects/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    set((state) => ({
      projects: state.projects.map((p) => (p._id === id ? data.project : p)),
      current: state.current?._id === id ? data.project : state.current,
    }));
  },

  deleteProject: async (id) => {
    const res = await fetch(`/api/projects/${id}`, { method: "DELETE" });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error);
    }
    set((state) => ({
      projects: state.projects.filter((p) => p._id !== id),
      current: state.current?._id === id ? null : state.current,
    }));
  },

  addMember: async (projectId, username, role) => {
    const res = await fetch(`/api/projects/${projectId}/members`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, role }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    set((state) => ({
      current: state.current?._id === projectId
        ? { ...state.current, members: data.members }
        : state.current,
    }));
  },

  updateMember: async (projectId, username, role) => {
    const res = await fetch(`/api/projects/${projectId}/members`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, role }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    set((state) => ({
      current: state.current?._id === projectId
        ? { ...state.current, members: data.members }
        : state.current,
    }));
  },

  removeMember: async (projectId, username) => {
    const res = await fetch(`/api/projects/${projectId}/members`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    set((state) => ({
      current: state.current?._id === projectId
        ? { ...state.current, members: data.members }
        : state.current,
    }));
  },
}));
