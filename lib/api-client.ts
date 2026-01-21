import { BoardState } from './types';

const API_BASE = '/api/boards';

export interface CreateBoardResponse {
  boardId: string;
}

export interface BoardStateResponse extends BoardState {
  id: string;
  state: number[][];
  step: number;
  createdAt: string;
  stable?: boolean;
  message?: string;
}

export interface ApiError {
  error: string;
  message: string;
}

export async function createBoard(board: number[][]): Promise<CreateBoardResponse> {
  const response = await fetch(API_BASE, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ board }),
  });

  if (!response.ok) {
    const error: ApiError = await response.json();
    throw new Error(error.message || 'Failed to create board');
  }

  return response.json();
}

export async function getBoard(id: string): Promise<BoardStateResponse> {
  const response = await fetch(`${API_BASE}/${id}`);

  if (!response.ok) {
    const error: ApiError = await response.json();
    throw new Error(error.message || 'Failed to fetch board');
  }

  return response.json();
}

export async function getNextState(id: string): Promise<BoardStateResponse> {
  const response = await fetch(`${API_BASE}/${id}/next`);

  if (!response.ok) {
    const error: ApiError = await response.json();
    throw new Error(error.message || 'Failed to compute next state');
  }

  return response.json();
}

export async function getStateAtStep(id: string, n: number): Promise<BoardStateResponse> {
  const response = await fetch(`${API_BASE}/${id}/states?n=${n}`);

  if (!response.ok) {
    const error: ApiError = await response.json();
    throw new Error(error.message || 'Failed to compute state');
  }

  return response.json();
}

export async function findFinalState(
  id: string,
  maxAttempts: number
): Promise<BoardStateResponse> {
  const response = await fetch(`${API_BASE}/${id}/final?maxAttempts=${maxAttempts}`);

  if (!response.ok) {
    const error: ApiError = await response.json();
    throw new Error(error.message || 'Failed to find final state');
  }

  return response.json();
}
