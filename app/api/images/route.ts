import { NextResponse } from "next/server";
import { jsonError } from "../../lib/api-response";
import { listImages, parseConnectionSettings } from "../../lib/docker-client";

export const dynamic = "force-dynamic";

export const GET = async (request: Request) => {
  try {
    const settings = parseConnectionSettings(request);
    const images = await listImages(settings);

    return NextResponse.json(images);
  } catch (error) {
    return jsonError(error, "Unable to load images");
  }
};
