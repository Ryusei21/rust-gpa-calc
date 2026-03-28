import type { SubjectEntry } from '../types';

const STORAGE_KEY = 'gpa_calc_subjects';

export const saveSubjects = (subjects: SubjectEntry[]) => {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(subjects));
    } catch (e) {
        console.error("Failed to save subjects:", e);
    }
};

export const loadSubjects = (): SubjectEntry[] | null => {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
            return JSON.parse(stored);
        }
    } catch (e) {
        console.error("Failed to load subjects:", e);
    }
    return null;
};
