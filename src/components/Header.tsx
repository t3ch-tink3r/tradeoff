import { FC } from "react";
import { Sliders, Sparkles, RefreshCw, Cpu, CheckCircle2 } from "lucide-react";

interface HeaderProps {
  onLoadDemo: () => void;
  onResetResources: () => void;
  hasCustomChanges: boolean;
  activeModelName?: string;
  isSimulatingLocally: boolean;
}

export const Header: FC<HeaderProps> = ({
  onLoadDemo,
  onResetResources,
  hasCustomChanges,
  activeModelName,
  isSimulatingLocally,
}) => {
  return (
    <header className="border-b border-slate-200 bg-white/90 backdrop-blur-md sticky top-0 z-30 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center text-white shadow-md">
            <Sliders className="w-5 h-5 text-amber-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight text-slate-900">
                Tradeoff
              </h1>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-semibold rounded-full bg-amber-100 text-amber-800 border border-amber-200">
                <Cpu className="w-3 h-3 text-amber-700" />
                Deterministic Simulator
              </span>
            </div>
            <p className="text-xs text-slate-700 font-medium">
              Change the constraint. See the decision change.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto justify-between sm:justify-end">
          {activeModelName && (
            <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-100 border border-slate-200 text-xs font-medium text-slate-700">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              Scenario: <strong className="text-slate-900 truncate max-w-[140px]">{activeModelName}</strong>
            </div>
          )}

          {isSimulatingLocally && (
            <div className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              100% Local JS Engine
            </div>
          )}

          <button
            id="try-demo-button"
            type="button"
            onClick={onLoadDemo}
            className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-amber-500 hover:bg-amber-600 text-white shadow-xs transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Try Demo
          </button>

          {hasCustomChanges && (
            <button
              id="reset-resources-button"
              type="button"
              onClick={onResetResources}
              className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Reset Sliders
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
