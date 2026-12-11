import { redirect } from "next/navigation";

import { LoginForm } from "@/app/login/login-form";
import { getSession } from "@/lib/auth";

export const metadata = {
  title: "Нэвтрэх | NOMAD админ",
};

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  if (await getSession()) redirect("/");

  const params = await searchParams;
  const reason = typeof params.reason === "string" ? params.reason : undefined;
  const next = typeof params.next === "string" ? params.next : undefined;

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex flex-col items-center gap-2 text-center">
          <span
            aria-hidden
            className="flex size-9 items-center justify-center rounded-[var(--radius-panel)] bg-ink text-sm font-bold text-surface"
          >
            N
          </span>
          <div>
            <p className="text-base font-semibold tracking-[0.22em] text-ink">NOMAD</p>
            <p className="mt-0.5 text-xs uppercase tracking-wider text-muted-soft">
              Удирдлагын систем
            </p>
          </div>
        </div>

        <div className="panel p-6">
          <h1 className="t-title text-ink">Нэвтрэх</h1>
          <p className="mt-1 text-muted">
            Ажилтны хэрэглэгчийн нэр, нууц үгээ оруулна уу.
          </p>
          <LoginForm reason={reason} next={next} />
        </div>
      </div>
    </main>
  );
}
