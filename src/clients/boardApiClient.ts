import { BoardState } from "../types/models";

const API_ENDPOINT_BASE = "/api/boards";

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

export async function createBoard(
  boardState: number[][]
): Promise<CreateBoardResponse> {
  const response = await fetch(API_ENDPOINT_BASE, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ board: boardState }),
  });

  if (!response.ok) {
    const errorData: ApiError = await response.json();
    throw new Error(errorData.message || "Failed to create board");
  }

  return response.json();
}

export async function getBoardById(
  boardId: string
): Promise<BoardStateResponse> {
  const response = await fetch(`${API_ENDPOINT_BASE}/${boardId}`);

  if (!response.ok) {
    const errorData: ApiError = await response.json();
    throw new Error(errorData.message || "Failed to fetch board");
  }

  return response.json();
}

export async function getNextGeneration(
  boardId: string
): Promise<BoardStateResponse> {
  const response = await fetch(`${API_ENDPOINT_BASE}/${boardId}/next`);

  if (!response.ok) {
    const errorData: ApiError = await response.json();
    throw new Error(errorData.message || "Failed to compute next state");
  }

  return response.json();
}

export async function getStateAtStepsAhead(
  boardId: string,
  stepsAhead: number
): Promise<BoardStateResponse> {
  const response = await fetch(
    `${API_ENDPOINT_BASE}/${boardId}/states?n=${stepsAhead}`
  );

  if (!response.ok) {
    const errorData: ApiError = await response.json();
    throw new Error(errorData.message || "Failed to compute state");
  }

  return response.json();
}

export async function findFinalStableState(
  boardId: string,
  maximumAttempts: number
): Promise<BoardStateResponse> {
  const response = await fetch(
    `${API_ENDPOINT_BASE}/${boardId}/final?maxAttempts=${maximumAttempts}`
  );

  if (!response.ok) {
    const errorData: ApiError = await response.json();
    throw new Error(errorData.message || "Failed to find final state");
  }

  return response.json();
}
