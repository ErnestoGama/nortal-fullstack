'use client';

interface BoardVisualizationProps {
  board: number[][];
  cellSize?: number;
}

export default function BoardVisualization({ board, cellSize = 20 }: BoardVisualizationProps) {
  if (!board || board.length === 0) {
    return <div className="text-gray-500">No board to display</div>;
  }

  const rows = board.length;
  const cols = board[0]?.length || 0;

  return (
    <div
      className="inline-block border-2 border-gray-300 bg-white"
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${cols}, ${cellSize}px)`,
        gap: '1px',
        padding: '1px',
      }}
    >
      {board.map((row, rowIndex) =>
        row.map((cell, colIndex) => (
          <div
            key={`${rowIndex}-${colIndex}`}
            className={`transition-colors duration-100 ${
              cell === 1 ? 'bg-blue-600' : 'bg-gray-100'
            }`}
            style={{
              width: `${cellSize}px`,
              height: `${cellSize}px`,
            }}
            title={`${rowIndex},${colIndex}: ${cell === 1 ? 'Alive' : 'Dead'}`}
          />
        ))
      )}
    </div>
  );
}
