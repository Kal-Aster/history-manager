import Work from "../types/Work";

/**
 * Work that keeps navigation unsettled: any non-locking work, and a lock whose
 * release is in progress (its `history.go(-1)` has not landed yet). A lock that
 * is simply held is not navigation and does not count.
 */
export default function isNavigationWork(work: Work): boolean {
    return !work.locking || work.finishing;
}
