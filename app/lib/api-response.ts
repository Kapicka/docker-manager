import { NextResponse } from "next/server";
import { DockerConnectionError, getDockerErrorMessage, getDockerErrorStatus } from "./docker-client";

export const jsonError = (error: unknown, fallback: string, fallbackStatus = 500) => {
  if (error instanceof DockerConnectionError) {
    return NextResponse.json(
      {
        ok: false,
        message: error.message
      },
      { status: error.status }
    );
  }

  return NextResponse.json(
    {
      ok: false,
      message: getDockerErrorMessage(error, fallback)
    },
    { status: getDockerErrorStatus(error, fallbackStatus) }
  );
};

export const requireContainerId = (id: string | undefined): string => {
  if (!id) {
    throw new DockerConnectionError("Container id is required", 400);
  }

  return decodeURIComponent(id);
};

export const requireImageId = (id: string | undefined): string => {
  if (!id) {
    throw new DockerConnectionError("Image id is required", 400);
  }

  return decodeURIComponent(id);
};
