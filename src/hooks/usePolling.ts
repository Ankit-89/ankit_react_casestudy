import { useEffect, useRef } from "react";

export function usePolling(callback: () => void, interval: number) {
    const savedCallback = useRef(callback);

    // Remember the latest callback if it changes
    useEffect(() => {
        savedCallback.current = callback;
    }, [callback]);

    useEffect(() => {
        if (interval <= 0) return;
        const id = setInterval(() => {
            savedCallback.current();
        }, interval);
        return () => clearInterval(id);
    }, [interval]);
}