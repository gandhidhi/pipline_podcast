"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import { mockProjects, mockEpisodes } from "@/lib/mockData";
import { Episode } from "@/types";

type Tab = "audio" | "transcription" | "blog" | "email";

const TABS: { key: Tab; label: string }[] = [
  { key: "audio", label: "音声ファイル" },
  { key: "transcription", label: "文字起こし" },
  { key: "blog", label: "ブログ用テキスト" },
  { key: "email", label: "メール配信用テキスト" },
];

export default function EpisodePage() {
  const { id, episodeId } = useParams<{ id: string; episodeId: string }>();
  const project = mockProjects.find((p) => p.id === id);
  const initial = mockEpisodes.find((e) => e.id === episodeId) ?? null;

  const [episode, setEpisode] = useState<Episode | null>(initial);
  const [activeTab, setActiveTab] = useState<Tab>("audio");
  const [transcribing, setTranscribing] = useState(false);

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

  function handleAudioUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    // モック：ファイル名をURLとして保存
    setEpisode((prev) => prev && { ...prev, audioUrl: file.name });
  }

  function handleTranscribe() {
    if (!episode?.audioUrl) return;
    setTranscribing(true);
    // モック：2秒後に文字起こし完了
    setTimeout(() => {
      setEpisode(
        (prev) =>
          prev && {
            ...prev,
            transcription:
              "（モック）文字起こし結果がここに表示されます。実際にはWhisper APIから返されたテキストが入ります。",
            status: "transcribed",
            updatedAt: new Date().toISOString(),
          }
      );
      setTranscribing(false);
      setActiveTab("transcription");
    }, 2000);
  }

  function handleGenerateBlog() {
    setEpisode(
      (prev) =>
        prev && {
          ...prev,
          blogText: prev.transcription ?? "",
          updatedAt: new Date().toISOString(),
        }
    );
  }

  function handleGenerateEmail() {
    setEpisode(
      (prev) =>
        prev && {
          ...prev,
          emailText: prev.transcription ?? "",
          updatedAt: new Date().toISOString(),
        }
    );
  }

  function handleSaveTranscription(text: string) {
    setEpisode(
      (prev) => prev && { ...prev, transcription: text, updatedAt: new Date().toISOString() }
    );
  }

  function handleSaveBlog(text: string) {
    setEpisode(
      (prev) => prev && { ...prev, blogText: text, updatedAt: new Date().toISOString() }
    );
  }

  function handleSaveEmail(text: string) {
    setEpisode(
      (prev) => prev && { ...prev, emailText: text, updatedAt: new Date().toISOString() }
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-5xl mx-auto px-4 py-8">
        <div className="mb-2">
          <Link
            href={`/projects/${id}`}
            className="text-sm text-black hover:text-gray-800"
          >
            ← {project.name}
          </Link>
        </div>
        <div className="mb-6">
          <div className="flex items-center gap-2">
            <span className="text-sm text-black">#{episode.episodeNumber}</span>
            <h1 className="text-2xl font-bold">{episode.title}</h1>
          </div>
        </div>

        {/* タブ */}
        <div className="flex border-b border-gray-200 mb-6">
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

        {/* 音声ファイル */}
        {activeTab === "audio" && (
          <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
            <h2 className="font-semibold">音声ファイル</h2>
            {episode.audioUrl ? (
              <div className="space-y-4">
                <p className="text-sm text-black">
                  ファイル：<span className="font-mono">{episode.audioUrl}</span>
                </p>
                <audio controls className="w-full" key={episode.audioUrl}>
                  <source src={episode.audioUrl} />
                </audio>
                <div className="flex gap-2">
                  <label className="text-sm px-4 py-2 rounded-lg border border-gray-300 hover:bg-gray-50 cursor-pointer">
                    ファイルを変更
                    <input
                      type="file"
                      accept=".mp3,.wav,.m4a"
                      className="hidden"
                      onChange={handleAudioUpload}
                    />
                  </label>
                  <button
                    onClick={handleTranscribe}
                    disabled={transcribing}
                    className="bg-black text-white text-sm px-4 py-2 rounded-lg hover:bg-gray-800 disabled:opacity-50"
                  >
                    {transcribing ? "文字起こし中..." : "文字起こし開始"}
                  </button>
                </div>
              </div>
            ) : (
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-10 text-center">
                <p className="text-black text-sm mb-4">
                  MP3 / WAV / M4A ファイルをアップロード
                </p>
                <label className="bg-black text-white text-sm px-4 py-2 rounded-lg hover:bg-gray-800 cursor-pointer">
                  ファイルを選択
                  <input
                    type="file"
                    accept=".mp3,.wav,.m4a"
                    className="hidden"
                    onChange={handleAudioUpload}
                  />
                </label>
              </div>
            )}
          </div>
        )}

        {/* 文字起こし */}
        {activeTab === "transcription" && (
          <TextEditor
            label="文字起こしテキスト"
            value={episode.transcription}
            placeholder="音声ファイルをアップロードして文字起こしを開始してください。"
            onSave={handleSaveTranscription}
          />
        )}

        {/* ブログ用テキスト */}
        {activeTab === "blog" && (
          <TextEditor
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
  onSave: (text: string) => void;
  onGenerate?: () => void;
}) {
  const [text, setText] = useState(value ?? "");
  const [saved, setSaved] = useState(false);

  function handleSave() {
    onSave(text);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold">{label}</h2>
        {onGenerate && (
          <button
            onClick={() => {
              onGenerate();
              // 生成後にtextを更新するためstateをリセット
              setTimeout(() => setText(value ?? ""), 50);
            }}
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
          className="bg-black text-white text-sm px-4 py-2 rounded-lg hover:bg-gray-800"
        >
          保存
        </button>
      </div>
    </div>
  );
}
