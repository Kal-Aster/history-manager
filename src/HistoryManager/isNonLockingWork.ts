import Work from "../types/Work";

export default function isNonLockingWork(work: Work): boolean {
    return !work.locking || work.finishing;
}
