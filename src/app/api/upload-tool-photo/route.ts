import { writeFile, mkdir } from "fs/promises";
import { join } from "path";
import { existsSync } from "fs";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;
    const toolName = formData.get("toolName") as string;

    if (!file) {
      return new Response(
        JSON.stringify({ error: "Missing file" }),
        { status: 400 }
      );
    }

    // Convert file to buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Ensure directory exists
    const uploadDir = join(process.cwd(), "public", "tool-photos");
    if (!existsSync(uploadDir)) {
      await mkdir(uploadDir, { recursive: true });
    }

    // Generate unique filename
    const ext = file.name.split(".").pop();
    const safeName = toolName 
      ? toolName.replace(/[^a-zA-Z0-9]/g, "-").toLowerCase()
      : "tool";
    const filename = `${safeName}-${Date.now()}.${ext}`;
    const filepath = join(uploadDir, filename);

    // Write file
    await writeFile(filepath, buffer);

    // Return the public URL
    const photoUrl = `/tool-photos/${filename}`;

    return new Response(
      JSON.stringify({
        success: true,
        photoUrl,
        message: "Tool photo uploaded successfully",
      }),
      { status: 200 }
    );
  } catch (error) {
    console.error("Tool photo upload error:", error);
    return new Response(
      JSON.stringify({ error: "Failed to upload tool photo" }),
      { status: 500 }
    );
  }
}
