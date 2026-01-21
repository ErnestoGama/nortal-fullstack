import { NextRequest, NextResponse } from "next/server";
import { getBoardById, updateBoardState } from "@/src/repositories/boardRepository";
import { computeNextState } from "@/src/core/gameOfLife";

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const currentBoard = getBoardById(params.id);

    if (!currentBoard) {
      return NextResponse.json(
        {
          error: "NotFoundError",
          message: `Board with id ${params.id} not found`,
        },
        { status: 404 }
      );
    }

    const nextGenerationState = computeNextState(currentBoard.state);
    const nextStepNumber = currentBoard.step + 1;

    updateBoardState(params.id, nextGenerationState, nextStepNumber);

    return NextResponse.json({
      id: currentBoard.id,
      state: nextGenerationState,
      step: nextStepNumber,
      createdAt: currentBoard.createdAt,
    });
  } catch (error) {
    console.error("Error computing next state:", error);
    return NextResponse.json(
      {
        error: "InternalServerError",
        message: "Failed to compute next state",
      },
      { status: 500 }
    );
  }
}
