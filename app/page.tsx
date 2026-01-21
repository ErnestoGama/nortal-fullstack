"use client";

import { useState } from "react";
import { getBoardById, BoardStateResponse } from "@/src/clients/boardApiClient";
import BoardDisplay from "@/components/BoardDisplay";
import BoardCreationForm from "@/components/BoardCreationForm";
import BoardControlPanel from "@/components/BoardControlPanel";

export default function Home() {
  const [board, setBoard] = useState<BoardStateResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadBoard = async (boardId: string) => {
    setLoading(true);
    setError(null);

    try {
      const data = await getBoardById(boardId);
      setBoard(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load board");
      setBoard(null);
    } finally {
      setLoading(false);
    }
  };

  const handleBoardCreated = (boardId: string) => {
    loadBoard(boardId);
  };

  const handleStateUpdate = (state: BoardStateResponse) => {
    setBoard(state);
    setError(null);
  };

  return (
    <main className="min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <header className="mb-12 text-center">
          <h1 className="text-5xl sm:text-6xl font-extrabold text-white mb-4">
            Conway&apos;s Game of Life
          </h1>
          <p className="text-lg text-white/90 max-w-2xl mx-auto">
            Interactive visualization with persistent state storage
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          <div className="lg:col-span-1">
            <BoardCreationForm onBoardCreated={handleBoardCreated} />
          </div>

          <div className="lg:col-span-1">
            <div className="glass-effect rounded-2xl p-8 card-shadow">
              <h2 className="text-2xl font-bold mb-6 text-gray-800">
                Board Visualization
              </h2>

              {loading && (
                <div className="flex flex-col items-center justify-center py-16">
                  <div className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                  <div className="text-gray-600">Loading...</div>
                </div>
              )}

              {error && !loading && (
                <div className="p-4 bg-red-50 border-l-4 border-red-500 rounded-lg text-red-700 text-sm mb-4">
                  {error}
                </div>
              )}

              {board && !loading && (
                <div className="space-y-6">
                  <div className="flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 p-6 rounded-xl border-2 border-gray-200 overflow-auto">
                    <BoardDisplay boardState={board.state} cellPixelSize={30} />
                  </div>

                  <div className="bg-gradient-to-br from-gray-50 to-white p-5 rounded-xl border border-gray-200 space-y-3">
                    <div className="flex justify-between items-center py-2 border-b border-gray-200">
                      <span className="text-sm font-medium text-gray-600">
                        Board ID
                      </span>
                      <span className="font-mono text-xs text-gray-800 bg-gray-100 px-3 py-1 rounded-lg truncate max-w-[200px]">
                        {board.id}
                      </span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-gray-200">
                      <span className="text-sm font-medium text-gray-600">
                        Generation
                      </span>
                      <span className="font-bold text-lg text-purple-600">
                        {board.step}
                      </span>
                    </div>
                    {board.stable !== undefined && (
                      <div className="flex justify-between items-center py-2">
                        <span className="text-sm font-medium text-gray-600">
                          Status
                        </span>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            board.stable
                              ? "bg-green-100 text-green-700"
                              : "bg-orange-100 text-orange-700"
                          }`}
                        >
                          {board.stable ? "Stable" : "Cyclic"}
                        </span>
                      </div>
                    )}
                    {board.message && (
                      <div className="mt-3 p-3 bg-blue-50 border-l-4 border-blue-400 rounded-lg text-blue-800 text-xs">
                        {board.message}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {!board && !loading && !error && (
                <div className="text-center py-16">
                  <div className="text-gray-500 text-lg font-medium mb-2">
                    Create a board to get started
                  </div>
                  <div className="text-gray-400 text-sm">
                    Choose a preset or enter your own pattern
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-1">
            {board ? (
              <BoardControlPanel
                boardId={board.id}
                currentStepNumber={board.step}
                onStateUpdate={handleStateUpdate}
              />
            ) : (
              <div className="glass-effect rounded-2xl p-8 card-shadow">
                <h2 className="text-2xl font-bold mb-6 text-gray-800">
                  Board Controls
                </h2>
                <div className="text-center py-12 text-gray-500">
                  Create a board to enable controls
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="glass-effect rounded-2xl p-8 card-shadow max-w-4xl mx-auto">
          <h3 className="text-xl font-bold text-gray-800 mb-4">
            How to Use
          </h3>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <div>
                <div className="font-semibold text-gray-800 mb-1">
                  1. Create a Board
                </div>
                <div className="text-sm text-gray-600">
                  Enter a JSON 2D array (0s and 1s) or select a preset pattern
                </div>
              </div>
              <div>
                <div className="font-semibold text-gray-800 mb-1">
                  2. Next Generation
                </div>
                <div className="text-sm text-gray-600">
                  Compute the next state according to Conway&apos;s rules
                </div>
              </div>
            </div>
            <div className="space-y-3">
              <div>
                <div className="font-semibold text-gray-800 mb-1">
                  3. Go N Steps
                </div>
                <div className="text-sm text-gray-600">
                  Compute the board state N steps ahead
                </div>
              </div>
              <div>
                <div className="font-semibold text-gray-800 mb-1">
                  4. Find Final State
                </div>
                <div className="text-sm text-gray-600">
                  Find a stable state or detect cycles
                </div>
              </div>
            </div>
          </div>
          <div className="mt-6 pt-6 border-t border-gray-200 text-sm text-gray-600">
            All board states are persisted and survive restarts
          </div>
        </div>
      </div>
    </main>
  );
}
