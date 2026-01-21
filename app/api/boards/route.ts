import { NextRequest, NextResponse } from "next/server";
import { createBoard } from "@/src/repositories/boardRepository";
import { validateBoard } from "@/src/utils/validators";

export async function POST(request: NextRequest) {
  try {
    const requestBody = await request.json();

    if (!requestBody.board) {
      return NextResponse.json(
        { error: "ValidationError", message: "Missing required field: board" },
        { status: 400 }
      );
    }

    if (!validateBoard(requestBody.board)) {
      return NextResponse.json(
        {
          error: "ValidationError",
          message:
            "Invalid board format. Must be a 2D array of 0s and 1s with equal row lengths",
        },
        { status: 400 }
      );
    }

    const boardId = createBoard(requestBody.board);

    return NextResponse.json({ boardId }, { status: 201 });
  } catch (error) {
    console.error("Error creating board:", error);
    return NextResponse.json(
      { error: "InternalServerError", message: "Failed to create board" },
      { status: 500 }
    );
  }
}
