/** Each sound and how loud it is, from 0 to 1. */
const VOLUMES = { pop: 0.9, mistake: 0.35, wave: 0.35, bump: 0.9, finish: 0.5 };

export type Sound = keyof typeof VOLUMES;

let context: AudioContext | null = null;
const loaded = new Map<Sound, AudioBuffer>();
let on = true;

export const isSoundOn = () => on;

/** Lasts until the page is reloaded. Settings will save it. */
export function setSoundOn(value: boolean) {
	on = value;
}

/**
 * Downloads the sounds that have not arrived. Call it from a click or a key
 * press, because browsers keep a page silent until then. A game must be
 * playable without sound, so failures are only logged.
 */
export function prepareSounds() {
	try {
		context ??= new AudioContext();
	} catch (error) {
		console.error(error);
		return;
	}
	context.resume().catch(console.error);
	for (const name of Object.keys(VOLUMES) as Sound[])
		if (!loaded.has(name)) load(context, name).catch(console.error);
}

async function load(to: AudioContext, name: Sound) {
	const response = await fetch(`/assets/sounds/${name}.wav`);
	if (!response.ok) throw new Error(`No sound called ${name}`);
	loaded.set(name, await to.decodeAudioData(await response.arrayBuffer()));
}

/** Does nothing if sound is off or this one has not arrived yet. */
export function playSound(name: Sound) {
	const buffer = loaded.get(name);
	if (!on || !context || !buffer) return;
	const source = new AudioBufferSourceNode(context, { buffer });
	const volume = new GainNode(context, { gain: VOLUMES[name] });
	source.connect(volume).connect(context.destination);
	source.start();
}
