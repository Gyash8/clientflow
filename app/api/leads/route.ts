import { getCurrentUser } from "@/lib/get-current-user";
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import clientPromise from "@/lib/mongodb";

export async function GET() {
  try {
    // Step 1: Get logged-in user
    const { user, response } = await getCurrentUser();

    if (!user) {
      return response;
    }

    // Step 2: Connect to MongoDB
    const client = await clientPromise;
    const db = client.db("clientflow");

    // Step 3: Fetch only logged-in user's leads
    const documents = await db
      .collection("leads")
      .find({ userId: user.id })
      .toArray();

    // Step 4: Format leads
    const leads = documents.map((doc) => ({
      ...doc,
      _id: doc._id.toString(),
      id: doc.id ?? doc._id.toString(),
      contactPerson: doc.contactPerson ?? "",
      role: doc.role ?? "",
      phone: doc.phone ?? "",
      email: doc.email ?? "",
      status: doc.status ?? "Prospect",
      followUpDate: doc.followUpDate ?? "",
    }));

    return NextResponse.json({ success: true, leads });
  } catch (error) {
    console.error("GET leads error:", error);
    console.error("Actual error details:", JSON.stringify(error, Object.getOwnPropertyNames(error), 2));

    return NextResponse.json(
      { success: false, message: "Failed to fetch leads" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    // Step 1: Identify logged-in user
    const { user, response } = await getCurrentUser();

    if (!user) {
      return response;
    }

    // Step 2: Read request body
    const body = await request.json();

    if (!body.company?.trim()) {
      return NextResponse.json(
        { success: false, message: "Company name is required" },
        { status: 400 }
      );
    }

    // Step 3: Connect to MongoDB
    const client = await clientPromise;
    const db = client.db("clientflow");

    // Step 4: Prepare lead data
    const lead = {
      userId: user.id,
      company: body.company.trim(),
      contactPerson: body.contactPerson ?? "",
      role: body.role ?? "",
      phone: body.phone ?? "",
      email: body.email ?? "",
      status: body.status ?? "Prospect",
      followUpDate: body.followUpDate ?? "",
      createdAt: new Date(),
    };

    // Step 5: Save lead
    const result = await db.collection("leads").insertOne(lead);

    return NextResponse.json(
      {
        success: true,
        lead: {
          ...lead,
          _id: result.insertedId.toString(),
          id: result.insertedId.toString(),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST leads error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to save lead" },
      { status: 500 }
    );
  }
}



export async function PATCH(request: Request) {
  try {
    // Step 1: Identify logged-in user
    const { user, response } = await getCurrentUser();

    if (!user) {
      return response;
    }

    // Step 2: Read request body
    const body = await request.json();
    const { id, ...updates } = body;

    if (typeof id !== "string" || !ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid lead ID" },
        { status: 400 }
      );
    }

    // Step 3: Allow only approved fields
    const allowedFields = [
      "company",
      "contactPerson",
      "role",
      "phone",
      "email",
      "status",
      "followUpDate",
    ];

    const safeUpdates = Object.fromEntries(
      Object.entries(updates).filter(([key]) => allowedFields.includes(key))
    );

    if (
      typeof safeUpdates.company === "string" &&
      !safeUpdates.company.trim()
    ) {
      return NextResponse.json(
        { success: false, message: "Company name is required" },
        { status: 400 }
      );
    }

    if (typeof safeUpdates.company === "string") {
      safeUpdates.company = safeUpdates.company.trim();
    }

    // Step 4: Connect to MongoDB
    const client = await clientPromise;
    const db = client.db("clientflow");

    // Step 5: Update only the owner's lead
    const result = await db.collection("leads").updateOne(
      {
        _id: new ObjectId(id),
        userId: user.id,
      },
      { $set: safeUpdates }
    );

    if (!result.matchedCount) {
      return NextResponse.json(
        { success: false, message: "Lead not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Lead updated",
    });
  } catch (error) {
    console.error("PATCH leads error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to update lead" },
      { status: 500 }
    );
  }
}



export async function DELETE(request: Request) {
  try {
    // Step 1: Identify logged-in user
    const { user, response } = await getCurrentUser();

    if (!user) {
      return response;
    }

    // Step 2: Get lead ID
    const { id } = await request.json();

    if (typeof id !== "string" || !ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid lead ID" },
        { status: 400 }
      );
    }

    // Step 3: Connect to MongoDB
    const client = await clientPromise;
    const db = client.db("clientflow");

    // Step 4: Delete only the owner's lead
    const result = await db.collection("leads").deleteOne({
      _id: new ObjectId(id),
      userId: user.id,
    });

    if (!result.deletedCount) {
      return NextResponse.json(
        { success: false, message: "Lead not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Lead deleted",
    });
  } catch (error) {
    console.error("DELETE leads error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to delete lead" },
      { status: 500 }
    );
  }
}
