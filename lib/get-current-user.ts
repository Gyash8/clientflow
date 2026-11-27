
import { auth } from "@/auth";
import { NextResponse } from "next/server";

export async function getCurrentUser() {
  const session = await auth();

  if (!session?.user || !session.user.email || !session.user.id) {
    return {
      user: null,
      response: NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      ),
    };
  }

  return {
    user: {
      id: session.user.id,
      email: session.user.email,
    },
    response: null,
  };
}
