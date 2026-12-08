import { afterEach, expect, test, vi } from "vitest";

import { fakeFetch, json, problem } from "./fetch.ts";
import { Disband } from "../src/index.ts";

const origin = "https://api.disband.test";

afterEach(() => {
	vi.unstubAllGlobals();
	vi.unstubAllEnvs();
});

const sentToken = (request: Request) => request.headers.get("authorization");

test("without a token, requests go out unauthenticated and a route needing one answers the API's 401", async () => {
	vi.stubEnv("DISBAND_KEY", "");
	const requests = fakeFetch(json({ stems: [] }), problem("unauthenticated", 401));
	const disband = new Disband({ origin });
	await disband.catalog();
	await expect(disband.usage()).rejects.toMatchObject({ name: "ApiError", status: 401 });
	expect(requests.map(sentToken)).toEqual([null, null]);
});

test("a token given to the client wins over DISBAND_KEY", async () => {
	vi.stubEnv("DISBAND_KEY", "disband_environment");
	const requests = fakeFetch(json({}), json({}));
	await new Disband({ origin, token: "disband_given" }).usage();
	await new Disband({ origin }).usage();
	expect(requests.map(sentToken)).toEqual(["Bearer disband_given", "Bearer disband_environment"]);
});

test("the deprecated apiKey still authenticates", async () => {
	const requests = fakeFetch(json({}));
	await new Disband({ origin, apiKey: "disband_old" }).usage();
	expect(requests.map(sentToken)).toEqual(["Bearer disband_old"]);
});
