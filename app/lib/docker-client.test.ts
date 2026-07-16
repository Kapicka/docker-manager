import { describe, expect, it } from "vitest";
import {
  DockerConnectionError,
  getDockerErrorStatus,
  isDockerUnavailableError,
  redactEnvironment,
  validateConnectionSettings
} from "./docker-client";

describe("validateConnectionSettings", () => {
  it("accepts local TCP Docker settings", () => {
    expect(
      validateConnectionSettings({
        mode: "tcp",
        host: "127.0.0.1",
        port: 2375,
        protocol: "http"
      })
    ).toEqual({
      mode: "tcp",
      host: "127.0.0.1",
      port: 2375,
      protocol: "http"
    });
  });

  it("rejects non-local TCP hosts", () => {
    expect(() =>
      validateConnectionSettings({
        mode: "tcp",
        host: "docker.example.com",
        port: 2375,
        protocol: "http"
      })
    ).toThrow(DockerConnectionError);
  });
});

describe("redactEnvironment", () => {
  it("redacts likely secrets while preserving safe values", () => {
    expect(
      redactEnvironment([
        "NODE_ENV=production",
        "POSTGRES_PASSWORD=secret-value",
        "API_KEY=abc123",
        "SESSION_TOKEN=token-value"
      ])
    ).toEqual([
      "NODE_ENV=production",
      "POSTGRES_PASSWORD=<redacted>",
      "API_KEY=<redacted>",
      "SESSION_TOKEN=<redacted>"
    ]);
  });
});

describe("getDockerErrorStatus", () => {
  it("maps Docker not found and conflict statuses directly", () => {
    expect(getDockerErrorStatus({ statusCode: 404 })).toBe(404);
    expect(getDockerErrorStatus({ statusCode: 409 })).toBe(409);
  });

  it("maps Docker 304 action-state errors to an API conflict", () => {
    expect(getDockerErrorStatus({ statusCode: 304 })).toBe(409);
  });

  it("maps Docker daemon disconnect errors to unavailable", () => {
    expect(isDockerUnavailableError({ code: "ECONNREFUSED" })).toBe(true);
    expect(isDockerUnavailableError({ code: "ENOENT" })).toBe(true);
    expect(isDockerUnavailableError({ message: "socket hang up" })).toBe(true);
    expect(getDockerErrorStatus({ code: "ECONNRESET" })).toBe(503);
  });

  it("falls back for unknown errors", () => {
    expect(getDockerErrorStatus({ statusCode: 418 }, 500)).toBe(500);
    expect(getDockerErrorStatus(new Error("boom"), 503)).toBe(503);
  });
});
