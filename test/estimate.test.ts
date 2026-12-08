import { afterEach, expect, test, vi } from "vitest";

import { fakeFetch, json } from "./fetch.ts";
import { Disband } from "../src/index.ts";

afterEach(() => vi.unstubAllGlobals());

test("an estimate repeats stems like a create", async () => {
	const requests = fakeFetch(json({ charge: 38, extra: {} }));
	const disband = new Disband({ origin: "https://api.disband.test", token: "disband_key" });
	await disband.estimate({ stems: ["vocals", "instrumental"], duration: 222.4 });
	expect(requests.map((request) => new URL(request.url).search)).toEqual([
		"?duration=222.4&stems=vocals&stems=instrumental",
	]);
});
