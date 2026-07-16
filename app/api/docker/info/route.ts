import { NextResponse } from "next/server";
import { getDockerInfo, parseConnectionSettings } from "../../../lib/docker-client";
import { jsonError } from "../../../lib/api-response";

export const dynamic = "force-dynamic";

export const GET = async (request: Request) => {
  try {
    const settings = parseConnectionSettings(request);
    const info = await getDockerInfo(settings);
    const status = info.connected ? 200 : 503;

    return NextResponse.json(info, { status });
  } catch (error) {
    return jsonError(error, "Unable to check Docker connection");
  }
};
