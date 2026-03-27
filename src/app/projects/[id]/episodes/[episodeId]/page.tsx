"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import { createClient } from "@/lib/supabase";
import { Project, Episode } from "@/types";

type Tab = "audio" | "transcription" | "blog" | "email";

const TABS: { key: Tab; label: string }[] = [
  { key: "audio", label: "音声ファイル" },
  { key: "transcription", label: "文字起こし" },
  { key: "blog", label: "ブログ用テキスト" },
  { key: "email", label: "メール配信用テキスト" },
];

export default function EpisodePage() {
  const supabase = createClient();
  const { id, episodeId } = useParams<{ id: string; episodeId: string }>();
  const [project, setProject] = useState<Project | null>(null);
  const [episode, setEpisode] = useState<Episode | null>(null);
  const [audioSignedUrl, setAudioSignedUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>("audio");
  const [transcribing, setTranscribing] = useState(false);

  useEffect(() => {
    async function load() {
      const [{ data: projectData }, { data: episodeData }] = await Promise.all([
        supabase.from("projects").select("*").eq("id", id).single(),
        supabase.from("episodes").select("*").eq("id", episodeId).single(),
      ]);
      if (projectData) {
        setProject({
          id: projectData.id,
          userId: projectData.user_id,
          name: projectData.name,
          description: projectData.description ?? "",
          createdAt: projectData.created_at,
        });
      }
      if (episodeData) {
        const ep = toEpisode(episodeData);
        setEpisode(ep);
        if (ep.audioUrl) {
          const { data: signed } = await supabase.storage
            .from("audio")
            .createSignedUrl(ep.audioUrl, 3600);
          if (signed) setAudioSignedUrl(signed.signedUrl);
        }
      }
      setLoading(false);
    }
    load();
  }, [episodeId]);

  async function updateEpisode(fields: Record<string, unknown>) {
    const { data } = await supabase
      .from("episodes")
      .update({ ...fields, updated_at: new Date().toISOString() })
      .eq("id", episodeId)
      .select()
      .single();
    if (data) setEpisode(toEpisode(data));
  }

  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  async function handleAudioUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);

    if (!/^[\x00-\x7F]+$/.test(file.name)) {
      setUploadError("ファイル名は英数字・記号のみ使用してください（日本語不可）。");
      e.target.value = "";
      return;
    }

    setUploading(true);

    const path = `${episodeId}/${file.name}`;
    const { error } = await supabase.storage.from("audio").upload(path, file, { upsert: true });

    if (error) {
      setUploadError("アップロードに失敗しました。");
      setUploading(false);
      return;
    }

    // DBにはパスを保存、再生には署名付きURLを使用
    await updateEpisode({ audio_file_path: path });
    const { data: signed } = await supabase.storage.from("audio").createSignedUrl(path, 3600);
    if (signed) setAudioSignedUrl(signed.signedUrl);
    setUploading(false);
  }

  const [transcribeError, setTranscribeError] = useState<string | null>(null);

  async function handleTranscribe() {
    if (!episode?.audioUrl) return;
    setTranscribing(true);
    setTranscribeError(null);

    const res = await fetch("/api/transcribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ audioPath: episode.audioUrl, episodeId }),
    });

    if (!res.ok) {
      setTranscribeError("文字起こしに失敗しました。");
      setTranscribing(false);
      return;
    }

    const { transcript } = await res.json();
    setEpisode((prev) =>
      prev ? { ...prev, transcription: transcript, status: "transcribed" } : prev
    );
    setTranscribing(false);
    setActiveTab("transcription");
  }

  async function handleSaveTranscription(text: string) {
    await updateEpisode({ transcript: text });
  }

  async function handleSaveBlog(text: string) {
    await updateEpisode({ blog_text: text });
  }

  async function handleSaveEmail(text: string) {
    await updateEpisode({ email_text: text });
  }

  async function handleGenerateBlog() {
    if (!episode?.transcription) return;
    await updateEpisode({ blog_text: episode.transcription });
  }

  async function handleGenerateEmail() {
    if (!episode?.transcription) return;
    await updateEpisode({ email_text: episode.transcription });
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <main className="max-w-5xl mx-auto px-4 py-8">
          <p className="text-sm text-gray-500">読み込み中...</p>
        </main>
      </div>
    );
  }

  if (!episode || !project) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <main className="max-w-5xl mx-auto px-4 py-8">
          <p className="text-black">エピソードが見つかりません。</p>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-5xl mx-auto px-4 py-8">
        <div className="mb-2">
          <Link href={`/projects/${id}`} className="text-sm text-black hover:text-gray-800">
            ← {project.name}
          </Link>
        </div>
        <div className="mb-6">
          <div className="flex items-center gap-2">
            <span className="text-sm text-black">#{episode.episodeNumber}</span>
            <h1 className="text-2xl font-bold">{episode.title}</h1>
          </div>
        </div>

        {/* タブ：モバイルはドロップダウン、sm以上はタブ */}
        <div className="mb-6">
          {/* モバイル用セレクト */}
          <select
            value={activeTab}
            onChange={(e) => setActiveTab(e.target.value as Tab)}
            className="sm:hidden w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black bg-white"
          >
            {TABS.map((tab) => (
              <option key={tab.key} value={tab.key}>
                {tab.label}
              </option>
            ))}
          </select>
          {/* デスクトップ用タブ */}
          <div className="hidden sm:flex border-b border-gray-200">
            {TABS.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors ${
                  activeTab === tab.key
                    ? "border-black text-black"
                    : "border-transparent text-black hover:text-black"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* 音声ファイル */}
        {activeTab === "audio" && (
          <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
            <h2 className="font-semibold">音声ファイル</h2>
            {uploadError && <p className="text-sm text-red-500">{uploadError}</p>}
            {transcribeError && <p className="text-sm text-red-500">{transcribeError}</p>}
            {episode.audioUrl ? (
              <div className="space-y-4">
                <audio controls className="w-full" key={audioSignedUrl ?? episode.audioUrl}>
                  {audioSignedUrl && <source src={audioSignedUrl} />}
                </audio>
                <div className="flex flex-col sm:flex-row gap-2">
                  <label className={`text-sm px-4 py-2 rounded-lg border border-gray-300 hover:bg-gray-50 cursor-pointer text-center ${uploading ? "opacity-50 pointer-events-none" : ""}`}>
                    {uploading ? "アップロード中..." : "ファイルを変更"}
                    <input
                      type="file"
                      accept=".mp3,.wav,.m4a"
                      className="hidden"
                      onChange={handleAudioUpload}
                      disabled={uploading}
                    />
                  </label>
                  <button
                    onClick={handleTranscribe}
                    disabled={transcribing || uploading}
                    className="bg-black text-white text-sm px-4 py-2 rounded-lg hover:bg-gray-800 disabled:opacity-50"
                  >
                    {transcribing ? "文字起こし中..." : "文字起こし開始"}
                  </button>
                </div>
              </div>
            ) : (
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-10 text-center">
                <p className="text-black text-sm mb-1">
                  MP3 / WAV / M4A ファイルをアップロード
                </p>
                <p className="text-xs text-gray-400 mb-4">
                  ファイル名は英数字のみ使用してください（日本語不可）
                </p>
                <label className={`bg-black text-white text-sm px-4 py-2 rounded-lg hover:bg-gray-800 cursor-pointer ${uploading ? "opacity-50 pointer-events-none" : ""}`}>
                  {uploading ? "アップロード中..." : "ファイルを選択"}
                  <input
                    type="file"
                    accept=".mp3,.wav,.m4a"
                    className="hidden"
                    onChange={handleAudioUpload}
                    disabled={uploading}
                  />
                </label>
              </div>
            )}
          </div>
        )}

        {/* 文字起こし */}
        {activeTab === "transcription" && (
          <TextEditor
            key={`transcription-${episode.updatedAt}`}
            label="文字起こしテキスト"
            value={episode.transcription}
            placeholder="音声ファイルをアップロードして文字起こしを開始してください。"
            onSave={handleSaveTranscription}
          />
        )}

        {/* ブログ用テキスト */}
        {activeTab === "blog" && (
          <TextEditor
            key={`blog-${episode.updatedAt}`}
            label="ブログ用テキスト"
            value={episode.blogText}
            placeholder="文字起こしが完了後、「生成」ボタンでテキストを作成できます。"
            onSave={handleSaveBlog}
            onGenerate={episode.transcription ? handleGenerateBlog : undefined}
          />
        )}

        {/* メール配信用テキスト */}
        {activeTab === "email" && (
          <TextEditor
            key={`email-${episode.updatedAt}`}
            label="メール配信用テキスト"
            value={episode.emailText}
            placeholder="文字起こしが完了後、「生成」ボタンでテキストを作成できます。"
            onSave={handleSaveEmail}
            onGenerate={episode.transcription ? handleGenerateEmail : undefined}
          />
        )}
      </main>
    </div>
  );
}

function TextEditor({
  label,
  value,
  placeholder,
  onSave,
  onGenerate,
}: {
  label: string;
  value: string | null;
  placeholder: string;
  onSave: (text: string) => Promise<void>;
  onGenerate?: () => Promise<void>;
}) {
  const [text, setText] = useState(value ?? "");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  async function handleSave() {
    setSaving(true);
    await onSave(text);
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  async function handleGenerate() {
    if (!onGenerate) return;
    await onGenerate();
  }

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold">{label}</h2>
        {onGenerate && (
          <button
            onClick={handleGenerate}
            className="text-sm px-4 py-2 rounded-lg border border-gray-300 hover:bg-gray-50"
          >
            生成
          </button>
        )}
      </div>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={placeholder}
        rows={12}
        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black resize-none"
      />
      <div className="flex items-center justify-end gap-3">
        {saved && <span className="text-sm text-green-600">保存しました</span>}
        <button
          onClick={handleSave}
          disabled={saving}
          className="bg-black text-white text-sm px-4 py-2 rounded-lg hover:bg-gray-800 disabled:opacity-50"
        >
          {saving ? "保存中..." : "保存"}
        </button>
      </div>
    </div>
  );
}

function toEpisode(row: Record<string, unknown>): Episode {
  return {
    id: row.id as string,
    projectId: row.project_id as string,
    title: row.title as string,
    episodeNumber: row.episode_number as number,
    status: row.status as Episode["status"],
    audioUrl: (row.audio_file_path as string) ?? null,
    transcription: (row.transcript as string) ?? null,
    blogText: (row.blog_text as string) ?? null,
    emailText: (row.email_text as string) ?? null,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
  };
}
