"use client";

import { useState } from "react";
import {
  getNextGeneration,
  getStateAtStepsAhead,
  findFinalStableState,
  BoardStateResponse,
} from "@/src/clients/boardApiClient";

interface BoardControlPanelProps {
  boardId: string;
  currentStepNumber: number;
  onStateUpdate: (state: BoardStateResponse) => void;
}

export default function BoardControlPanel({
  boardId,
  currentStepNumber,
  onStateUpdate,
}: BoardControlPanelProps) {
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [steps, setSteps] = useState("5");
  const [maxAttempts, setMaxAttempts] = useState("100");

  const handleAction = async (
    action: () => Promise<BoardStateResponse>,
    actionName: string
  ) => {
    setLoading(actionName);
    setError(null);

    try {
      const result = await action();
      onStateUpdate(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Operation failed");
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="glass-effect rounded-2xl p-8 card-shadow card-shadow-hover">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Board Controls</h2>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 rounded-lg text-red-700 text-sm">
          {error}
        </div>
      )}

      <div className="space-y-5">
        <div>
          <button
            onClick={() =>
              handleAction(() => getNextGeneration(boardId), "next")
            }
            disabled={loading !== null}
            className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white font-semibold py-3 px-6 rounded-xl disabled:from-gray-400 disabled:to-gray-400 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl"
          >
            {loading === "next" ? "Computing..." : "Next Generation"}
          </button>
          <p className="text-xs text-gray-500 mt-2">Compute next state</p>
        </div>

        <div>
          <div className="flex gap-2">
            <input
              type="number"
              value={steps}
              onChange={(e) => setSteps(e.target.value)}
              min="1"
              className="flex-1 px-3 py-2.5 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 bg-white/50 font-medium text-sm"
              placeholder="Steps"
            />
            <button
              onClick={() =>
                handleAction(
                  () => getStateAtStepsAhead(boardId, parseInt(steps, 10)),
                  "steps"
                )
              }
              disabled={
                loading !== null || !steps || parseInt(steps, 10) < 1
              }
              className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-semibold py-2.5 px-4 rounded-xl disabled:from-gray-400 disabled:to-gray-400 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl text-sm whitespace-nowrap"
            >
              {loading === "steps" ? "..." : "Go"}
            </button>
          </div>
          <p className="text-xs text-gray-500 mt-2">Compute N steps ahead</p>
        </div>

        <div>
          <div className="flex gap-2">
            <input
              type="number"
              value={maxAttempts}
              onChange={(e) => setMaxAttempts(e.target.value)}
              min="1"
              className="flex-1 px-3 py-2.5 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 bg-white/50 font-medium text-sm"
              placeholder="Max Attempts"
            />
            <button
              onClick={() =>
                handleAction(
                  () =>
                    findFinalStableState(boardId, parseInt(maxAttempts, 10)),
                  "final"
                )
              }
              disabled={
                loading !== null || !maxAttempts || parseInt(maxAttempts, 10) < 1
              }
              className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold py-2.5 px-4 rounded-xl disabled:from-gray-400 disabled:to-gray-400 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl text-sm whitespace-nowrap"
            >
              {loading === "final" ? "..." : "Find"}
            </button>
          </div>
          <p className="text-xs text-gray-500 mt-2">
            Find stable state or detect cycles
          </p>
        </div>
      </div>
    </div>
  );
}
