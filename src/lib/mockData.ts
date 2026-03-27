import { Project, Episode } from "@/types";

export const mockProjects: Project[] = [
  {
    id: "project-1",
    userId: "user-1",
    name: "テックトーク",
    description: "テクノロジーについて話すポッドキャスト",
    createdAt: "2026-01-10T09:00:00Z",
  },
  {
    id: "project-2",
    userId: "user-1",
    name: "デザイン雑談",
    description: "UIUXデザインをテーマにした番組",
    createdAt: "2026-02-01T09:00:00Z",
  },
];

export const mockEpisodes: Episode[] = [
  {
    id: "episode-1",
    projectId: "project-1",
    title: "AIの最前線",
    episodeNumber: 1,
    status: "transcribed",
    audioUrl: "/mock/audio1.mp3",
    transcription:
      "今日はAIの最前線についてお話しします。近年、大規模言語モデルの進化が目覚ましく...",
    blogText: "今日はAIの最前線についてお話しします。近年、大規模言語モデルの進化が目覚ましく...",
    emailText: "今日はAIの最前線についてお話しします。近年、大規模言語モデルの進化が目覚ましく...",
    createdAt: "2026-01-15T10:00:00Z",
    updatedAt: "2026-01-15T12:00:00Z",
  },
  {
    id: "episode-2",
    projectId: "project-1",
    title: "Next.jsの新機能",
    episodeNumber: 2,
    status: "draft",
    audioUrl: null,
    transcription: null,
    blogText: null,
    emailText: null,
    createdAt: "2026-02-01T10:00:00Z",
    updatedAt: "2026-02-01T10:00:00Z",
  },
  {
    id: "episode-3",
    projectId: "project-2",
    title: "デザインシステムの作り方",
    episodeNumber: 1,
    status: "draft",
    audioUrl: "/mock/audio3.mp3",
    transcription: null,
    blogText: null,
    emailText: null,
    createdAt: "2026-02-10T10:00:00Z",
    updatedAt: "2026-02-10T10:00:00Z",
  },
];
