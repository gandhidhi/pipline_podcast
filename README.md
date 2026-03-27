# Pipline Podcast

ポッドキャスト制作の管理ツール。音声ファイルのアップロード・文字起こし・テキスト編集をプロジェクト単位で管理します。

## システム構成

```
フロントエンド (Next.js)
│
├── 認証          Supabase Auth
├── データベース   Supabase PostgreSQL
├── ファイル保存   Supabase Storage（音声ファイル）
└── 文字起こし     OpenAI Whisper API
```

### 技術スタック

| 役割 | 技術 |
|---|---|
| フレームワーク | Next.js 16 (App Router) |
| 言語 | TypeScript |
| スタイリング | Tailwind CSS |
| バックエンド | Supabase (PostgreSQL / Auth / Storage) |
| 文字起こし | OpenAI Whisper API |
| デプロイ | Vercel |

### データモデル

**projects**
- ポッドキャスト番組単位のプロジェクト
- ユーザーごとに複数作成可能

**episodes**
- 1プロジェクトに複数のエピソード
- 音声ファイル・文字起こし・ブログ用テキスト・メール配信用テキストを管理
- ステータス: `draft` → `transcribed` → `published`

### 画面構成

```
/dashboard                          プロジェクト一覧
/projects/[id]                      エピソード一覧
/projects/[id]/episodes/[id]        エピソード詳細
  ├── 音声ファイル（アップロード・再生）
  ├── 文字起こし（Whisper API）
  ├── ブログ用テキスト
  └── メール配信用テキスト
```

## 環境変数

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY=
OPENAI_API_KEY=
```

---

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
