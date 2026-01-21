import { NextRequest, NextResponse } from "next/server";
import { getBoardById, updateBoardState } from "@/src/repositories/boardRepository";
import { findFinalState } from "@/src/core/gameOfLife";
import { validatePositiveInteger } from "@/src/utils/validators";

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const maxAttemptsParam = searchParams.get("maxAttempts");

    if (!maxAttemptsParam) {
      return NextResponse.json(
        {
          error: "ValidationError",
          message: "Missing required query parameter: maxAttempts",
        },
        { status: 400 }
      );
    }

    const maximumAttempts = parseInt(maxAttemptsParam, 10);
    if (!validatePositiveInteger(maximumAttempts)) {
      return NextResponse.json(
        {
          error: "ValidationError",
          message: "Parameter maxAttempts must be a positive integer",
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

    const finalStateResult = findFinalState(
      currentBoard.state,
      maximumAttempts
    );
    const finalStepNumber = currentBoard.step + finalStateResult.step;
    updateBoardState(params.id, finalStateResult.state, finalStepNumber);

    if (finalStateResult.isStable) {
      return NextResponse.json({
        id: currentBoard.id,
        state: finalStateResult.state,
        step: finalStepNumber,
        createdAt: currentBoard.createdAt,
        stable: true,
        message: "Board reached a stable state (still-life)",
      });
    } else if (finalStateResult.isCyclic) {
      return NextResponse.json(
        {
          error: "CyclicStateError",
          message: "Board entered a cycle (oscillator pattern detected)",
          state: finalStateResult.state,
          step: finalStepNumber,
        },
        { status: 422 }
      );
    } else {
      return NextResponse.json(
        {
          error: "MaxAttemptsExceeded",
          message: `Could not determine final state within ${maximumAttempts} attempts`,
          state: finalStateResult.state,
          step: finalStepNumber,
        },
        { status: 422 }
      );
    }
  } catch (error) {
    console.error("Error finding final state:", error);
    return NextResponse.json(
      { error: "InternalServerError", message: "Failed to find final state" },
      { status: 500 }
    );
  }
}
