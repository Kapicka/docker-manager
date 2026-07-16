import { NextResponse } from "next/server";
import { jsonError, requireImageId } from "../../../lib/api-response";
import { inspectImage, parseConnectionSettings } from "../../../lib/docker-client";

export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{
    id?: string;
  }>;
};

export const GET = async (request: Request, context: RouteContext) => {
  try {
    const settings = parseConnectionSettings(request);
    const { id } = await context.params;
    const image = await inspectImage(settings, requireImageId(id));

    return NextResponse.json(image);
  } catch (error) {
    return jsonError(error, "Unable to inspect image");
  }
};
