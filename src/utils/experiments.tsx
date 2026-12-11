import { createContext, useContext, useMemo, useState, type PropsWithChildren } from 'react';

export type AttendanceVariant = 'button' | 'prompt';

type ExperimentContextValue = {
  attendanceVariant: AttendanceVariant;
  setAttendanceVariant: (variant: AttendanceVariant) => void;
};

const ExperimentContext = createContext<ExperimentContextValue | null>(null);

export function ExperimentProvider({ children }: PropsWithChildren) {
  const [attendanceVariant, setAttendanceVariant] = useState<AttendanceVariant>('button');
  const value = useMemo(() => ({ attendanceVariant, setAttendanceVariant }), [attendanceVariant]);

  return <ExperimentContext.Provider value={value}>{children}</ExperimentContext.Provider>;
}

export function useAttendanceExperiment() {
  const context = useContext(ExperimentContext);
  if (!context) throw new Error('useAttendanceExperiment must be used inside ExperimentProvider');
  return context;
}
