"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import { mockProjects, mockEpisodes } from "@/lib/mockData";
import { Episode } from "@/types";

const STATUS_LABEL: Record<string, string> = {
  draft: "下書き",
  transcribed: "文字起こし済み",
  published: "公開済み",
};

const STATUS_COLOR: Record<string, string> = {
  draft: "bg-gray-100 text-black",
  transcribed: "bg-blue-100 text-blue-700",
  published: "bg-green-100 text-green-700",
};

export default function ProjectPage() {
  const { id } = useParams<{ id: string }>();
  const project = mockProjects.find((p) => p.id === id);
  const initial = mockEpisodes.filter((e) => e.projectId === id);
  const [episodes, setEpisodes] = useState<Episode[]>(initial);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    const nextNumber =
      episodes.length > 0 ? Math.max(...episodes.map((e) => e.episodeNumber)) + 1 : 1;
    const newEpisode: Episode = {
      id: `episode-${Date.now()}`,
      projectId: id,
      title: title.trim(),
      episodeNumber: nextNumber,
      status: "draft",
      audioUrl: null,
      transcription: null,
      blogText: null,
      emailText: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setEpisodes((prev) => [...prev, newEpisode]);
    setTitle("");
    setShowForm(false);
  }

  function handleDelete(episodeId: string) {
    setEpisodes((prev) => prev.filter((e) => e.id !== episodeId));
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <main className="max-w-5xl mx-auto px-4 py-8">
          <p className="text-black">プロジェクトが見つかりません。</p>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-5xl mx-auto px-4 py-8">
        <div className="mb-2">
          <Link href="/dashboard" className="text-sm text-black hover:text-gray-800">
            ← プロジェクト一覧
          </Link>
        </div>
        <div className="flex items-center justify-between mb-2">
          <h1 className="text-2xl font-bold">{project.name}</h1>
          <button
            onClick={() => setShowForm((v) => !v)}
            className="bg-black text-white text-sm px-4 py-2 rounded-lg hover:bg-gray-800"
          >
            + エピソード追加
          </button>
        </div>
        {project.description && (
          <p className="text-sm text-black mb-6">{project.description}</p>
        )}

        {showForm && (
          <form
            onSubmit={handleCreate}
            className="bg-white border border-gray-200 rounded-xl p-6 mb-6 space-y-4"
          >
            <h2 className="font-semibold text-lg">新規エピソード</h2>
            <div>
              <label className="block text-sm font-medium mb-1">タイトル</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
                placeholder="例：AIの最前線"
                required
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
                追加
              </button>
            </div>
          </form>
        )}

        {episodes.length === 0 ? (
          <p className="text-black text-sm">エピソードがありません。</p>
        ) : (
          <ul className="space-y-3">
            {episodes.map((episode) => (
              <li
                key={episode.id}
                className="bg-white border border-gray-200 rounded-xl px-6 py-4 flex items-center justify-between hover:border-gray-400 transition-colors"
              >
                <Link
                  href={`/projects/${id}/episodes/${episode.id}`}
                  className="flex-1 min-w-0"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-black shrink-0">
                      #{episode.episodeNumber}
                    </span>
                    <p className="font-semibold truncate">{episode.title}</p>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full shrink-0 ${STATUS_COLOR[episode.status]}`}
                    >
                      {STATUS_LABEL[episode.status]}
                    </span>
                  </div>
                </Link>
                <button
                  onClick={() => handleDelete(episode.id)}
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
