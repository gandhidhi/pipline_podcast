"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import { createClient } from "@/lib/supabase";
import { Project } from "@/types";

export default function DashboardPage() {
  const supabase = createClient();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  useEffect(() => {
    async function load() {
      const { data } = await supabase
        .from("projects")
        .select("*")
        .order("created_at", { ascending: false });
      if (data) {
        setProjects(
          data.map((p) => ({
            id: p.id,
            userId: p.user_id,
            name: p.name,
            description: p.description ?? "",
            createdAt: p.created_at,
          }))
        );
      }
      setLoading(false);
    }
    load();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const { data } = await supabase
      .from("projects")
      .insert({ name: name.trim(), description: description.trim(), user_id: user.id })
      .select()
      .single();

    if (data) {
      setProjects((prev) => [
        {
          id: data.id,
          userId: data.user_id,
          name: data.name,
          description: data.description ?? "",
          createdAt: data.created_at,
        },
        ...prev,
      ]);
    }
    setName("");
    setDescription("");
    setShowForm(false);
  }

  async function handleDelete(id: string) {
    await supabase.from("projects").delete().eq("id", id);
    setProjects((prev) => prev.filter((p) => p.id !== id));
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-5xl mx-auto px-4 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
          <h1 className="text-2xl font-bold">プロジェクト一覧</h1>
          <button
            onClick={() => setShowForm((v) => !v)}
            className="bg-black text-white text-sm px-4 py-2 rounded-lg hover:bg-gray-800 w-full sm:w-auto"
          >
            + 新規プロジェクト
          </button>
        </div>

        {showForm && (
          <form
            onSubmit={handleCreate}
            className="bg-white border border-gray-200 rounded-xl p-6 mb-6 space-y-4"
          >
            <h2 className="font-semibold text-lg">新規プロジェクト</h2>
            <div>
              <label className="block text-sm font-medium mb-1">プロジェクト名</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
                placeholder="例：テックトーク"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">説明</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
                placeholder="番組の説明を入力"
                rows={3}
              />
            </div>
            <div className="flex gap-2 justify-end">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="text-sm px-4 py-2 rounded-lg border border-gray-300 hover:bg-gray-50"
              >
                キャンセル
              </button>
              <button
                type="submit"
                className="bg-black text-white text-sm px-4 py-2 rounded-lg hover:bg-gray-800"
              >
                作成
              </button>
            </div>
          </form>
        )}

        {loading ? (
          <p className="text-sm text-gray-500">読み込み中...</p>
        ) : projects.length === 0 ? (
          <p className="text-black text-sm">プロジェクトがありません。</p>
        ) : (
          <ul className="space-y-3">
            {projects.map((project) => (
              <li
                key={project.id}
                className="bg-white border border-gray-200 rounded-xl px-6 py-4 flex items-center justify-between hover:border-gray-400 transition-colors"
              >
                <Link href={`/projects/${project.id}`} className="flex-1 min-w-0">
                  <p className="font-semibold truncate">{project.name}</p>
                  {project.description && (
                    <p className="text-sm text-black mt-0.5 truncate">{project.description}</p>
                  )}
                </Link>
                <button
                  onClick={() => handleDelete(project.id)}
                  className="ml-4 text-sm text-red-500 hover:text-red-700 shrink-0"
                >
                  削除
                </button>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
