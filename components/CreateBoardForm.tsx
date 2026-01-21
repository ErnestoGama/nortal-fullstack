'use client';

import { useState } from 'react';
import { createBoard } from '@/lib/api-client';

interface CreateBoardFormProps {
  onBoardCreated: (boardId: string) => void;
}

const PRESET_PATTERNS = {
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

export default function CreateBoardForm({ onBoardCreated }: CreateBoardFormProps) {
  const [boardInput, setBoardInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      let board: number[][];

      try {
        board = JSON.parse(boardInput);
      } catch (parseError) {
        throw new Error('Invalid JSON format. Please enter a valid 2D array.');
      }

      if (!Array.isArray(board) || board.length === 0) {
        throw new Error('Board must be a non-empty 2D array');
      }

      const response = await createBoard(board);
      onBoardCreated(response.boardId);
      setBoardInput('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create board');
    } finally {
      setLoading(false);
    }
  };

  const loadPreset = (patternName: keyof typeof PRESET_PATTERNS) => {
    setBoardInput(JSON.stringify(PRESET_PATTERNS[patternName], null, 2));
    setError(null);
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-xl font-bold mb-4">Create New Board</h2>

      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Preset Patterns
        </label>
        <div className="flex flex-wrap gap-2">
          {Object.keys(PRESET_PATTERNS).map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => loadPreset(name as keyof typeof PRESET_PATTERNS)}
              className="px-3 py-1 bg-gray-200 hover:bg-gray-300 rounded text-sm capitalize transition-colors"
            >
              {name}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <label htmlFor="board-input" className="block text-sm font-medium text-gray-700 mb-2">
            Board State (JSON 2D array of 0s and 1s)
          </label>
          <textarea
            id="board-input"
            value={boardInput}
            onChange={(e) => {
              setBoardInput(e.target.value);
              setError(null);
            }}
            placeholder='[[0,1,0],[0,1,0],[0,1,0]]'
            className="w-full h-32 p-3 border border-gray-300 rounded-md font-mono text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            required
          />
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md text-red-700 text-sm">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? 'Creating...' : 'Create Board'}
        </button>
      </form>
    </div>
  );
}
