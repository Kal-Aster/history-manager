import LockingWork from "../types/LockingWork";
import Work from "../types/Work";

import getInternalState from "./getInternalState";
import isNavigationWork from "./isNavigationWork";

export default function createWork(locking: false): Work;
export default function createWork(locking: true): LockingWork;
export default function createWork(
    locking: boolean
): Work | LockingWork {
    let finished: boolean = false;
    let finishing: boolean = false;

    const {
        works,
        onworkfinished,
        onnonlockingworkfinished
    } = getInternalState();

    const work: Work = {
        get locking(): boolean {
            return locking;
        },
        get finished(): boolean {
            return finished;
        },
        get finishing(): boolean {
            return finishing;
        },
        finish(): void {
            if (finished) {
                return;
            }
            finished = true;
            finishing = false;

            let i: number = works.length - 1;
            for (; i >= 0; i--) {
                if (works[i] === work) {
                    works.splice(i, 1);
                    break;
                }
            }

            if (i < 0) {
                return;
            }

            // Waiters that only care about navigation settling (not held locks)
            // resume as soon as no navigation work (non-locking work or a lock
            // release in progress) remains.
            if (!works.some(isNavigationWork)) {
                while (
                    onnonlockingworkfinished.length > 0 &&
                    !works.some(isNavigationWork)
                ) {
                    let [callback, context] = onnonlockingworkfinished.shift()!;
                    callback.call(context || window);
                }
            }

            if (works.length === 0) {
                while (onworkfinished.length > 0 && works.length === 0) {
                    let [callback, context] = onworkfinished.shift()!;
                    callback.call(context || window);
                }
            }
        },
        beginFinish(): void {
            finishing = true;
        },
        askFinish(): boolean {
            return false;
        }
    };
    works.push(work);

    return work;
}