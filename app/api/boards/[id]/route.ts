import { NextRequest, NextResponse } from "next/server";
import { getBoardById } from "@/src/repositories/boardRepository";

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const boardData = getBoardById(params.id);

    if (!boardData) {
      return NextResponse.json(
        {
          error: "NotFoundError",
          message: `Board with id ${params.id} not found`,
        },
        { status: 404 }
      );
    }

    return NextResponse.json(boardData);
  } catch (error) {
    console.error("Error fetching board:", error);
    return NextResponse.json(
      { error: "InternalServerError", message: "Failed to fetch board" },
      { status: 500 }
    );
  }
}
