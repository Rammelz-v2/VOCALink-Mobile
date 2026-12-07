import React from "react";
import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useLiveCC } from "../../contexts/LiveCCContext";

import AACBoard     from "../../components/screens/board";
import Home         from "../../components/screens/home";
import LiveCC       from "../../components/screens/livecc";
import ProfileUI    from "../../components/screens/profile";
import BottomNav, { TabName } from "../../components/ui/BottomNav";
import TeacherNotifBanner from "../../components/ui/TeacherNotifBanner";
import { Colors as C } from "../../constants/tokens";
import { appendSentMessage } from "../../utils/sentMessages";
import { useSessionManager } from "../../hooks/useSessionManager";
import { useTeacherNotif } from "../../hooks/useTeacherNotif";
import { useState, useEffect } from "react";

export default function TabsLayout() {
  const { lines }   = useLiveCC();
  const insets      = useSafeAreaInsets();

  const [active, setActive] = useState<TabName>("home");

  const { sessionCode, joining, joinError, joinSession, leaveSession } = useSessionManager();
  const { notif, dismissNotif } = useTeacherNotif(lines);

  // Keep the AAC Board persistently mounted after first visit — it holds 300+
  // Reanimated cells and remounting causes a 0.5–1s lag.
  const [boardMounted, setBoardMounted] = useState(false);
  useEffect(() => {
    if (active === "board") setBoardMounted(true);
  }, [active]);

  const boardActive = active === "board";

  return (
    <View style={styles.container}>
      <View style={styles.screen}>

        {/* AAC Board — kept mounted after first visit; hidden via display:none when inactive */}
        {boardMounted && (
          <View
            style={boardActive ? styles.boardActive : styles.boardHidden}
            pointerEvents={boardActive ? "auto" : "none"}
          >
            <AACBoard
              onSendToTeacher={(msg) => appendSentMessage(msg)}
              sessionCode={sessionCode}
            />
          </View>
        )}

        {active === "home" && (
          <Home
            setActive={setActive}
            sessionCode={sessionCode}
            joinSession={joinSession}
            leaveSession={leaveSession}
            joining={joining}
            joinError={joinError}
          />
        )}
        {active === "livecc"  && <LiveCC setActive={(t) => setActive(t as TabName)} sessionCode={sessionCode} />}
        {active === "profile" && <ProfileUI />}

      </View>

      <BottomNav active={active} setActive={setActive} unread={0} />

      {notif && (
        <TeacherNotifBanner
          notif={notif}
          topOffset={insets.top + 8}
          onDismiss={dismissNotif}
          onOpenLiveCC={() => setActive("livecc")}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container:   { flex: 1, backgroundColor: C.bg },
  screen:      { flex: 1 },
  boardActive: { flex: 1 },
  boardHidden: { display: "none" },
});
