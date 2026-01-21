'use client';

import { useState } from 'react';
import {
  getNextState,
  getStateAtStep,
  findFinalState,
  BoardStateResponse,
} from '@/lib/api-client';

interface BoardControlsProps {
  boardId: string;
  currentStep: number;
  onStateUpdate: (state: BoardStateResponse) => void;
}

export default function BoardControls({
  boardId,
  currentStep,
  onStateUpdate,
}: BoardControlsProps) {
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [nSteps, setNSteps] = useState('5');
  const [maxAttempts, setMaxAttempts] = useState('100');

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
      setError(err instanceof Error ? err.message : 'Operation failed');
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-xl font-bold mb-4">Board Controls</h2>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md text-red-700 text-sm">
          {error}
        </div>
      )}

      <div className="space-y-4">
        <div>
          <button
            onClick={() => handleAction(() => getNextState(boardId), 'next')}
            disabled={loading !== null}
            className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            {loading === 'next' ? 'Computing...' : 'Next Generation'}
          </button>
          <p className="text-xs text-gray-500 mt-1">Compute and persist the next state</p>
        </div>

        <div>
          <div className="flex gap-2">
            <input
              type="number"
              value={nSteps}
              onChange={(e) => setNSteps(e.target.value)}
              min="1"
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Steps"
            />
            <button
              onClick={() =>
                handleAction(() => getStateAtStep(boardId, parseInt(nSteps, 10)), 'steps')
              }
              disabled={loading !== null || !nSteps || parseInt(nSteps, 10) < 1}
              className="bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
            >
              {loading === 'steps' ? 'Computing...' : 'Go N Steps'}
            </button>
          </div>
          <p className="text-xs text-gray-500 mt-1">Compute state N steps ahead</p>
        </div>

        <div>
          <div className="flex gap-2">
            <input
              type="number"
              value={maxAttempts}
              onChange={(e) => setMaxAttempts(e.target.value)}
              min="1"
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Max Attempts"
            />
            <button
              onClick={() =>
                handleAction(() => findFinalState(boardId, parseInt(maxAttempts, 10)), 'final')
              }
              disabled={loading !== null || !maxAttempts || parseInt(maxAttempts, 10) < 1}
              className="bg-purple-600 text-white py-2 px-4 rounded-md hover:bg-purple-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
            >
              {loading === 'final' ? 'Finding...' : 'Find Final State'}
            </button>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Find stable state or detect cycles (oscillators)
          </p>
        </div>
      </div>
    </div>
  );
}
