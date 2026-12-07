import { useCallback, useEffect, useRef, useState } from "react";
import type { CCLine } from "../contexts/LiveCCContext";

export interface TeacherNotif {
  text: string;
  name: string;
}

export function useTeacherNotif(lines: CCLine[]) {
  const [notif,             setNotif]             = useState<TeacherNotif | null>(null);
  const notifTimerRef       = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prevTeacherCountRef = useRef<number | null>(null);

  const dismissNotif = useCallback(() => {
    if (notifTimerRef.current) clearTimeout(notifTimerRef.current);
    setNotif(null);
  }, []);

  useEffect(() => {
    const teacherLines = lines.filter(l => l.speaker === "teacher" && !l.text.includes("[ACK]"));

    if (prevTeacherCountRef.current === null) {
      prevTeacherCountRef.current = teacherLines.length;
      return;
    }

    if (teacherLines.length > prevTeacherCountRef.current) {
      const newest = teacherLines[teacherLines.length - 1];
      if (notifTimerRef.current) clearTimeout(notifTimerRef.current);
      setNotif({ text: newest.text, name: newest.name });
      notifTimerRef.current = setTimeout(dismissNotif, 4500);
    }

    prevTeacherCountRef.current = teacherLines.length;
  }, [lines, dismissNotif]);

  return { notif, dismissNotif };
}
