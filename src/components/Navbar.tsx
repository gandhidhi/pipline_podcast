"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase";

export default function Navbar() {
  const router = useRouter();
  const supabase = createClient();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/auth/login");
    router.refresh();
  };

  return (
    <header className="bg-white border-b border-gray-200">
      <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/dashboard" className="font-semibold text-lg tracking-tight">
          Podcast Pipeline
        </Link>
        <nav className="flex items-center gap-4 text-sm text-black">
          <Link href="/dashboard" className="hidden sm:block hover:text-black">
            プロジェクト一覧
          </Link>
          <button onClick={handleLogout} className="hover:text-black text-gray-500">
            ログアウト
          </button>
        </nav>
      </div>
    </header>
  );
}
