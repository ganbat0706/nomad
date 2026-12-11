import { redirect } from "next/navigation";

import { LoginForm } from "@/app/login/login-form";
import { RedlinePattern } from "@/components/brand/redline-pattern";
import { RedlineWordmark } from "@/components/brand/redline-wordmark";
import { getSession } from "@/lib/auth";

export const metadata = {
  title: "Sign in | REDLINE Admin",
};

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  if (await getSession()) redirect("/");

  const params = await searchParams;
  const reason = typeof params.reason === "string" ? params.reason : undefined;
  const next = typeof params.next === "string" ? params.next : undefined;

  return (
    <main className="grid min-h-dvh md:grid-cols-2">
      {/* Зүүн тал — брэндийн талбай. Жижиг дэлгэцэнд зай эзлэхгүйн тулд нуугдана. */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-rail p-10 text-rail-text md:flex">
        <RedlinePattern count={12} />
        <RedlineWordmark
          className="relative h-5 w-[150px] text-rail-text"
          label="REDLINE"
        />
        <p className="relative font-display text-xs font-extrabold uppercase tracking-[0.3em]">
          Cross the line.
        </p>
      </div>

      <div className="flex items-center justify-center bg-canvas px-4 py-10">
        <div className="w-full max-w-sm">
          {/* Утсан дээр зүүн талын брэндийн блок байхгүй тул энд тэмдэг гарна */}
          <RedlineWordmark
            className="mb-6 h-4 w-[120px] text-ink md:hidden"
            label="REDLINE"
          />

          <div className="panel p-6">
            <h1 className="font-display text-2xl font-extrabold uppercase tracking-tight text-ink">
              Sign in
            </h1>
            <p className="mt-1 text-muted">
              Enter your staff username and password.
            </p>
            <LoginForm reason={reason} next={next} />
          </div>
        </div>
      </div>
    </main>
  );
}
