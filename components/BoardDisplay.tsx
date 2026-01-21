"use client";

interface BoardDisplayProps {
  boardState: number[][];
  cellPixelSize?: number;
}

export default function BoardDisplay({
  boardState,
  cellPixelSize = 20,
}: BoardDisplayProps) {
  if (!boardState || boardState.length === 0) {
    return <div className="text-gray-400 text-center py-8">No board</div>;
  }

  const rows = boardState.length;
  const cols = boardState[0]?.length || 0;

  return (
    <div
      className="inline-block border-4 border-gray-300 rounded-lg bg-white shadow-lg"
      style={{
        display: "grid",
        gridTemplateColumns: `repeat(${cols}, ${cellPixelSize}px)`,
        gap: "2px",
        padding: "4px",
      }}
    >
      {boardState.map((row, i) =>
        row.map((cell, j) => (
          <div
            key={`${i}-${j}`}
            className={`transition-all duration-150 rounded-sm ${
              cell === 1
                ? "bg-gradient-to-br from-purple-500 to-indigo-600 shadow-md"
                : "bg-gray-50"
            }`}
            style={{
              width: `${cellPixelSize}px`,
              height: `${cellPixelSize}px`,
            }}
            title={`${i},${j}: ${cell === 1 ? "Alive" : "Dead"}`}
          />
        ))
      )}
    </div>
  );
}
