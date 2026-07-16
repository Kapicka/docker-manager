import { NextResponse } from "next/server";
import { jsonError, requireContainerId } from "../../../lib/api-response";
import { inspectContainer, parseConnectionSettings, runContainerAction } from "../../../lib/docker-client";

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
    const details = await inspectContainer(settings, requireContainerId(id));

    return NextResponse.json(details);
  } catch (error) {
    return jsonError(error, "Unable to inspect container");
  }
};

export const DELETE = async (request: Request, context: RouteContext) => {
  try {
    const settings = parseConnectionSettings(request);
    const { id } = await context.params;
    await runContainerAction(settings, requireContainerId(id), "remove");

    return NextResponse.json({ ok: true });
  } catch (error) {
    return jsonError(error, "Unable to remove container");
  }
};
