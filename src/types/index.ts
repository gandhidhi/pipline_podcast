export type EpisodeStatus = "draft" | "transcribed" | "published";

export type Project = {
  id: string;
  userId: string;
  name: string;
  description: string;
  createdAt: string;
};

export type Episode = {
  id: string;
  projectId: string;
  title: string;
  episodeNumber: number;
  status: EpisodeStatus;
  audioUrl: string | null;
  transcription: string | null;
  blogText: string | null;
  emailText: string | null;
  createdAt: string;
  updatedAt: string;
};
