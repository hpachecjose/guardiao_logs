
import { LogFileEntry } from '../types';

const STORAGE_KEY = 'log_integrity_baseline';

export const storageService = {
  saveBaseline: (entries: LogFileEntry[]) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  },

  getBaseline: (): LogFileEntry[] => {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  },

  clearBaseline: () => {
    localStorage.removeItem(STORAGE_KEY);
  },

  updateEntry: (entry: LogFileEntry) => {
    const baseline = storageService.getBaseline();
    const index = baseline.findIndex(e => e.id === entry.id || e.name === entry.name);
    if (index !== -1) {
      baseline[index] = entry;
    } else {
      baseline.push(entry);
    }
    storageService.saveBaseline(baseline);
  }
};
