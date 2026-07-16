import { NextResponse } from "next/server";
import { jsonError } from "../../lib/api-response";
import { listContainerGroups, parseConnectionSettings } from "../../lib/docker-client";

export const dynamic = "force-dynamic";

export const GET = async (request: Request) => {
  try {
    const settings = parseConnectionSettings(request);
    const groups = await listContainerGroups(settings);

    return NextResponse.json(groups);
  } catch (error) {
    return jsonError(error, "Unable to load containers");
  }
};
