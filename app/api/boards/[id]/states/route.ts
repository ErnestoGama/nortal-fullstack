import { NextRequest, NextResponse } from "next/server";
import {
  getBoardById,
  updateBoardState,
  getBoardStateAtStep,
} from "@/src/repositories/boardRepository";
import { computeNextState } from "@/src/core/gameOfLife";
import { validatePositiveInteger } from "@/src/utils/validators";

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const stepsParam = searchParams.get("n");

    if (!stepsParam) {
      return NextResponse.json(
        {
          error: "ValidationError",
          message: "Missing required query parameter: n",
        },
        { status: 400 }
      );
    }

    const stepsAhead = parseInt(stepsParam, 10);
    if (!validatePositiveInteger(stepsAhead)) {
      return NextResponse.json(
        {
          error: "ValidationError",
          message: "Parameter n must be a positive integer",
        },
        { status: 400 }
      );
    }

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

    const targetStepNumber = currentBoard.step + stepsAhead;

    const existingState = getBoardStateAtStep(params.id, targetStepNumber);
    if (existingState) {
      return NextResponse.json({
        id: currentBoard.id,
        state: existingState,
        step: targetStepNumber,
        createdAt: currentBoard.createdAt,
      });
    }

    let computedState = currentBoard.state;
    let currentStepNumber = currentBoard.step;

    while (currentStepNumber < targetStepNumber) {
      computedState = computeNextState(computedState);
      currentStepNumber++;
      updateBoardState(params.id, computedState, currentStepNumber);
    }

    return NextResponse.json({
      id: currentBoard.id,
      state: computedState,
      step: currentStepNumber,
      createdAt: currentBoard.createdAt,
    });
  } catch (error) {
    console.error("Error computing state at step:", error);
    return NextResponse.json(
      { error: "InternalServerError", message: "Failed to compute state" },
      { status: 500 }
    );
  }
}
