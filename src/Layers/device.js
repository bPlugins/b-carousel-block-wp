import { useSyncExternalStore } from 'react';

/**
 * The device the Layer panel edits, shared by every block of the content modals: the panel's device tabs set it,
 * and the canvas preview fades the blocks hidden on it (they stay selectable, so they can be shown again).
 */

let current = 'desktop';
const listeners = new Set();

export const setLayerDevice = device => {
	if (device !== current) {
		current = device;
		listeners.forEach(listener => listener());
	}
};

const subscribe = listener => {
	listeners.add(listener);

	return () => listeners.delete(listener);
};

export const useLayerDevice = () => useSyncExternalStore(subscribe, () => current);
