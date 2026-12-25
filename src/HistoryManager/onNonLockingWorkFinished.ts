import getInternalState from "./getInternalState";
import isNavigationWork from "./isNavigationWork";

/**
 * Like onWorkFinished, but only waits for navigation to settle: held locks
 * (their persistent LockingWork) are ignored. Resolves as soon as no
 * non-locking work and no lock release is pending, so acquiring a lock never
 * blocks on another lock already being held, but does wait for one being
 * released (its `history.go(-1)` would otherwise pop the new lock's entry).
 */
export default function onNonLockingWorkFinished<T>(
    callback: (this: T) => void, context: T
): void {
    const internalState = getInternalState();
    if (!internalState.works.some(isNavigationWork)) {
        callback.call(context || null as any);
        return;
    }
    internalState.onnonlockingworkfinished.push(
        [callback, context || null]
    );
}
