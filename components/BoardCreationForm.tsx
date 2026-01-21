"use client";

import { useState } from "react";
import { createBoard } from "@/src/clients/boardApiClient";

interface BoardCreationFormProps {
  onBoardCreated: (boardId: string) => void;
}

const PRESETS = {
  blinker: [
    [0, 0, 0],
    [1, 1, 1],
    [0, 0, 0],
  ],
  block: [
    [1, 1],
    [1, 1],
  ],
  toad: [
    [0, 1, 1, 1],
    [1, 1, 1, 0],
  ],
  glider: [
    [0, 1, 0],
    [0, 0, 1],
    [1, 1, 1],
  ],
  beacon: [
    [1, 1, 0, 0],
    [1, 1, 0, 0],
    [0, 0, 1, 1],
    [0, 0, 1, 1],
  ],
};

export default function BoardCreationForm({
  onBoardCreated,
}: BoardCreationFormProps) {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      let board: number[][];

      try {
        board = JSON.parse(input);
      } catch {
        throw new Error("Invalid JSON format");
      }

      if (!Array.isArray(board) || board.length === 0) {
        throw new Error("Board must be a non-empty 2D array");
      }

      const res = await createBoard(board);
      onBoardCreated(res.boardId);
      setInput("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create board");
    } finally {
      setLoading(false);
    }
  };

  const loadPreset = (name: keyof typeof PRESETS) => {
    setInput(JSON.stringify(PRESETS[name], null, 2));
    setError(null);
  };

  return (
    <div className="glass-effect rounded-2xl p-8 card-shadow card-shadow-hover">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">
        Create New Board
      </h2>

      <div className="mb-6">
        <label className="block text-sm font-semibold text-gray-700 mb-3">
          Preset Patterns
        </label>
        <div className="flex flex-wrap gap-2">
          {Object.keys(PRESETS).map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => loadPreset(name as keyof typeof PRESETS)}
              className="px-4 py-2 bg-gray-100 hover:bg-purple-100 border border-gray-200 hover:border-purple-300 rounded-lg text-sm font-medium capitalize transition-colors"
            >
              {name}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="mb-6">
          <label
            htmlFor="board-input"
            className="block text-sm font-semibold text-gray-700 mb-2"
          >
            Board State (JSON 2D array of 0s and 1s)
          </label>
          <textarea
            id="board-input"
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              setError(null);
            }}
            placeholder='[[0,1,0],[0,1,0],[0,1,0]]'
            className="w-full h-36 p-4 border-2 border-gray-200 rounded-xl font-mono text-sm focus:ring-2 focus:ring-purple-500 focus:border-purple-500 bg-white/50"
            required
          />
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 rounded-lg text-red-700 text-sm">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-semibold py-3 px-6 rounded-xl disabled:from-gray-400 disabled:to-gray-400 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl"
        >
          {loading ? "Creating..." : "Create Board"}
        </button>
      </form>
    </div>
  );
}
