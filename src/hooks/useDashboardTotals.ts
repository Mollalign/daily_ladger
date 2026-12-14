import { useCallback, useState } from 'react';
import type { MonthTotals, TodayTotals } from '@/src/types/ledger';
import { buildMonthTotals, buildTodayTotals } from '@/src/utils/calculations';

export function useDashboardTotals() {
  const [currentDate, setCurrentDate] = useState<Date>(() => new Date());
  const [todayTotals, setTodayTotals] = useState<TodayTotals>(() => buildTodayTotals(0, 0));
  const [monthTotals, setMonthTotals] = useState<MonthTotals>(() => buildMonthTotals(0, 0));

  const applyTotals = useCallback((today: TodayTotals, month: MonthTotals, referenceDate: Date) => {
    setCurrentDate(referenceDate);
    setTodayTotals(today);
    setMonthTotals(month);
  }, []);

  return {
    currentDate,
    todayTotals,
    monthTotals,
    applyTotals,
  };
}
