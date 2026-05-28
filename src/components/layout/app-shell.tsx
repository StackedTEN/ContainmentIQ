import { Sidebar } from "./sidebar";
import { TopBar } from "./topbar";
import { SafetyBanner } from "./safety-banner";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="cmd-canvas flex min-h-screen text-slate-200">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <SafetyBanner />
        <TopBar />
        <main className="scroll-thin flex-1 overflow-y-auto px-5 py-7 sm:px-8">
          <div className="mx-auto w-full max-w-6xl animate-fade-up">{children}</div>
        </main>
      </div>
    </div>
  );
}
