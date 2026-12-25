import HistoryManager from "../HistoryManager";
import OptionsManager from "../OptionsManager";

import createLockManagerWrapper from "./createLockManagerWrapper";

export default async function lock() {
    // Wait for in-flight navigation to settle, including a lock release still
    // in progress (its go(-1) must land before this lock pushes its entry), but
    // NOT for other held locks: their persistent work would otherwise block
    // stacking a second lock.
    await HistoryManager.onNonLockingWorkFinishedPromise();

    const lock = createLockManagerWrapper();

    await OptionsManager.goWith(
        OptionsManager.clearHref(),
        {
            ...OptionsManager.get(),
            locked: lock.lockManager.id
        }
    )

    lock.markSetupDone();
    return lock.lockManager;
}
