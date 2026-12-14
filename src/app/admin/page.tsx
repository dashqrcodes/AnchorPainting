import type { Metadata } from "next";
import { Owner } from "./Owner";

export const metadata: Metadata = { title: "Owner", robots: { index: false, follow: false } };

export default function AdminPage() {
  return <Owner supabaseUrl={process.env.NEXT_PUBLIC_SUPABASE_URL!} anonKey={process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!} />;
}
