import HistoryManager from "../HistoryManager";
import OptionsManager from "../OptionsManager";

import createLockManagerWrapper from "./createLockManagerWrapper";

export default async function lock() {
    // Wait for in-flight navigation to settle, but NOT for other held locks:
    // their persistent work would otherwise block stacking a second lock.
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
