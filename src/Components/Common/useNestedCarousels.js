import { useEffect, useRef } from 'react';

import { mountCarousels } from './mountCarousels';

/**
 * Starts the carousels inside HTML that React sets on an element, such as a Custom Blocks slide.
 *
 * @param options (optional): { isBackend, device } (Object)
 * @returns ref for the element holding the HTML
 */
const useNestedCarousels = ({ isBackend = false, device } = {}) => {
	const ref = useRef(null);
	const rootsRef = useRef([]);

	// After every render: new HTML brings new carousels. The ones already started no longer match
	useEffect(() => {
		ref.current && rootsRef.current.push(...mountCarousels(ref.current, { isBackend, device }));
	});

	// Later, because React can't unmount a root while it is rendering another
	useEffect(() => () => {
		const roots = rootsRef.current;
		rootsRef.current = [];
		setTimeout(() => roots.forEach(root => root.unmount()), 0);
	}, []);

	return ref;
};
export default useNestedCarousels;
