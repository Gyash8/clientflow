import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import clientPromise from "@/lib/mongodb";
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = body.name?.trim();
    const email = body.email?.trim().toLowerCase();
    const password = body.password;

    if (!name || !email || !password) {
      return NextResponse.json(
        { success: false, message: "Name, email and password are required" },
        { status: 400 },
      );
    }
    const hashedPassword = await bcrypt.hash(password, 12);
    const client = await clientPromise;
    const db = client.db("clientflow");
    const usersCollection = db.collection("users");
    const existingUser = await usersCollection.findOne({ email });

    if (existingUser) {
      return NextResponse.json(
        { success: false, message: "Email is already registered" },
        { status: 409 },
      );
    }
    const newUser = {
      name,
      email,
      password: hashedPassword,
      createdAt: new Date(),
    };
    const result = await usersCollection.insertOne(newUser);

    return NextResponse.json(
      {
        success: true,
        message: "Registration successful",
        userId: result.insertedId.toString(),
      },
      { status: 201 },
    );

    return NextResponse.json({
      success: true,
      message: "Input received successfully",
    });
  } catch (error) {
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  ) {
    return NextResponse.json(
      { success: false, message: "Email is already registered" },
      { status: 409 }
    );
  }

  console.error("Registration error:", error);

  return NextResponse.json(
    { success: false, message: "Registration failed" },
    { status: 500 }
  );
}
}