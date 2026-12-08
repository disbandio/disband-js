// process is undefined in Workers
export function tokenOf(token: string | undefined): string | undefined {
	return token || globalThis.process?.env.DISBAND_KEY || undefined;
}
