import { NextResponse } from "next/server";
import { jsonError, requireContainerId } from "../../../../lib/api-response";
import { parseConnectionSettings, runContainerAction } from "../../../../lib/docker-client";

export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{
    id?: string;
  }>;
};

export const POST = async (request: Request, context: RouteContext) => {
  try {
    const settings = parseConnectionSettings(request);
    const { id } = await context.params;
    await runContainerAction(settings, requireContainerId(id), "restart");

    return NextResponse.json({ ok: true });
  } catch (error) {
    return jsonError(error, "Unable to restart container");
  }
};
