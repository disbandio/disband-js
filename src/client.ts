import type { Catalog, Estimate, EstimateOptions } from "./types/stem.ts";
import type { StemFile } from "./types/separation.ts";
import { Api, type RequestOptions } from "./api.ts";
import { Separations } from "./separations.ts";
import type { Usage } from "./types/usage.ts";
import { tokenOf } from "./token.ts";

export type DisbandOptions = {
	/**
	 * An API key, or a connected app's token. `DISBAND_KEY` from the environment when omitted. Without either, only
	 * `catalog` and `estimate` succeed.
	 */
	token?: string;
	/** @deprecated Use `token`. */
	apiKey?: string;
	/** `https://api.disband.io` when omitted. */
	origin?: string;
	/** Retries for busy responses, and for network and server errors on reads and deletes. */
	maxRetries?: number;
};

export class Disband {
	readonly separations: Separations;
	readonly #api: Api;

	constructor({ token, apiKey, origin = "https://api.disband.io", maxRetries = 3 }: DisbandOptions = {}) {
		if (!Number.isInteger(maxRetries) || maxRetries < 0) {
			throw new RangeError("maxRetries must be a whole number of 0 or more");
		}
		this.#api = new Api({ origin, token: tokenOf(token ?? apiKey), retries: maxRetries });
		this.separations = new Separations(this.#api);
	}

	/** Fetches a stem file. Rejects with an `ApiError` once the separation has expired or was deleted. */
	download(file: StemFile, options: RequestOptions = {}): Promise<Response> {
		return this.#api.open(file.url, options);
	}

	/** The stems a separation can request. */
	catalog(options: RequestOptions = {}): Promise<Catalog> {
		return this.#api.json("/v1/catalog", options);
	}

	/** What a separation would be charged. */
	estimate({ stems, duration, ...options }: EstimateOptions & RequestOptions): Promise<Estimate> {
		const query = new URLSearchParams({ duration: String(duration) });
		for (const stem of stems) query.append("stems", stem);
		return this.#api.json(`/v1/estimate?${query}`, options);
	}

	/** The account's credits and limits. */
	usage(options: RequestOptions = {}): Promise<Usage> {
		return this.#api.json("/v1/usage", options);
	}
}
