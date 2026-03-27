import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function POST(req: NextRequest) {
  // 認証チェック
  const cookieStore = await cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY!,
    { cookies: { getAll: () => cookieStore.getAll() } }
  );
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { audioPath, episodeId } = await req.json();
  if (!audioPath || !episodeId) {
    return NextResponse.json({ error: "audioPath and episodeId are required" }, { status: 400 });
  }

  // Supabase Storageから音声ファイルを取得
  const { data: fileData, error: storageError } = await supabase.storage
    .from("audio")
    .download(audioPath);
  if (storageError || !fileData) {
    return NextResponse.json({ error: "音声ファイルの取得に失敗しました" }, { status: 500 });
  }

  // Whisper APIで文字起こし
  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const fileName = audioPath.split("/").pop() ?? "audio.mp3";
  const file = new File([fileData], fileName, { type: fileData.type });

  const transcription = await openai.audio.transcriptions.create({
    file,
    model: "whisper-1",
    language: "ja",
  });

  // DBに保存
  await supabase
    .from("episodes")
    .update({
      transcript: transcription.text,
      status: "transcribed",
      updated_at: new Date().toISOString(),
    })
    .eq("id", episodeId);

  return NextResponse.json({ transcript: transcription.text });
}
