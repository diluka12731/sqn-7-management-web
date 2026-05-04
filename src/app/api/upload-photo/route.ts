import { writeFile, mkdir } from "fs/promises";
import { join } from "path";
import { existsSync } from "fs";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;
    const svcNo = formData.get("svcNo") as string;

    if (!file || !svcNo) {
      return new Response(
        JSON.stringify({ error: "Missing file or service number" }),
        { status: 400 }
      );
    }

    // Convert file to buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Ensure directory exists
    const uploadDir = join(process.cwd(), "public", "personnel-photos");
    if (!existsSync(uploadDir)) {
      await mkdir(uploadDir, { recursive: true });
    }

    // Generate unique filename
    const ext = file.name.split(".").pop();
    const filename = `${svcNo}-${Date.now()}.${ext}`;
    const filepath = join(uploadDir, filename);

    // Write file
    await writeFile(filepath, buffer);

    // Return the public URL
    const photoUrl = `/personnel-photos/${filename}`;

    return new Response(
      JSON.stringify({
        success: true,
        photoUrl,
        message: "Photo uploaded successfully",
      }),
      { status: 200 }
    );
  } catch (error) {
    console.error("Photo upload error:", error);
    return new Response(
      JSON.stringify({ error: "Failed to upload photo" }),
      { status: 500 }
    );
  }
}
