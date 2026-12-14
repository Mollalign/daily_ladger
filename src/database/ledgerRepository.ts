import { getDatabase } from './database';
import { createLedgerRepository, type LedgerRepository } from './repositoryFactory';

export { createLedgerRepository, type LedgerRepository };

const defaultRepository = createLedgerRepository(getDatabase);

export const createEntry = defaultRepository.createEntry;
export const deleteEntry = defaultRepository.deleteEntry;
export const getAllEntries = defaultRepository.getAllEntries;
export const getTotalEntryCount = defaultRepository.getTotalEntryCount;
export const clearAllEntries = defaultRepository.clearAllEntries;
export const getEntriesForMonth = defaultRepository.getEntriesForMonth;
export const getEntriesByDate = defaultRepository.getEntriesByDate;
export const getTodayTotals = defaultRepository.getTodayTotals;
export const getMonthTotals = defaultRepository.getMonthTotals;
export const getIncomeTotal = defaultRepository.getIncomeTotal;
export const getExpenseTotal = defaultRepository.getExpenseTotal;
export const getCurrencyCode = defaultRepository.getCurrencyCode;
export const setCurrencyCode = defaultRepository.setCurrencyCode;
export const getThemeMode = defaultRepository.getThemeMode;
export const setThemeMode = defaultRepository.setThemeMode;
export const getHasCompletedOnboarding = defaultRepository.getHasCompletedOnboarding;
export const setHasCompletedOnboarding = defaultRepository.setHasCompletedOnboarding;
