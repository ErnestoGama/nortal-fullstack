export type Cell = 0 | 1;
export type Board = Cell[][];

export interface BoardState {
  id: string;
  state: Board;
  step: number;
  createdAt: string;
}

export interface CreateBoardRequest {
  board: Board;
}

export interface ApiError {
  error: string;
  message: string;
}
