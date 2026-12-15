import React, { useMemo, useState } from "react";
import { SafeAreaView, ScrollView, View, Text, Pressable, StyleSheet, Switch, Platform } from "react-native";
import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";

const C = {
  bg: "#0B1118", panel: "#141E29", panel2: "#1A2734", line: "#293746",
  text: "#F1F5F9", muted: "#8FA1B3", amber: "#F4A340", green: "#49C58A",
  red: "#F07474", blue: "#6CB7E8"
};

type Tab = "home" | "program" | "history" | "settings";

function Metric({ icon, label, value, unit, accent = C.amber }: { icon: keyof typeof Ionicons.glyphMap; label: string; value: string; unit?: string; accent?: string }) {
  return <View style={s.metric}>
    <View style={s.metricTop}><Ionicons name={icon} size={16} color={accent} /><Text style={s.metricLabel}>{label}</Text></View>
    <View style={s.metricValueRow}><Text style={s.metricValue}>{value}</Text>{unit ? <Text style={s.metricUnit}>{unit}</Text> : null}</View>
  </View>;
}

function SectionTitle({ title, right }: { title: string; right?: string }) {
  return <View style={s.sectionTitle}><Text style={s.sectionText}>{title}</Text>{right ? <Text style={s.sectionRight}>{right}</Text> : null}</View>;
}

export default function Home() {
  const [tab, setTab] = useState<Tab>("home");
  const [target, setTarget] = useState(21);
  const [power, setPower] = useState(3);
  const [enabled, setEnabled] = useState(false);
  const [notice, setNotice] = useState("Demo interattiva: nessun comando viene inviato alla stufa.");
  const [schedule, setSchedule] = useState(true);
  const [eco, setEco] = useState(false);

  const statusLabel = enabled ? "ATTIVA · SIMULAZIONE" : "SPENTA · SIMULAZIONE";
  const tempLabel = useMemo(() => "19.6", []);

  const action = (message: string) => setNotice(message + " — anteprima, stufa non collegata.");

  const Header = () => <View style={s.header}>
    <View>
      <Text style={s.brand}>JOLLY <Text style={{ color: C.amber }}>HOME</Text></Text>
      <Text style={s.subtitle}>i-Dea 2 Angolo  ·  CONTROL PANEL</Text>
    </View>
    <View style={s.headerRight}>
      <View style={s.demoPill}><View style={s.demoDot} /><Text style={s.demoText}>DEMO</Text></View>
      <View style={s.avatar}><Ionicons name="flame" size={19} color={C.amber} /></View>
    </View>
  </View>;

  const Nav = () => <View style={s.nav}>
    {([
      ["home", "grid-outline", "Home"],
      ["program", "calendar-outline", "Programma"],
      ["history", "stats-chart-outline", "Storico"],
      ["settings", "options-outline", "Sistema"]
    ] as const).map(([key, icon, label]) => <Pressable key={key} onPress={() => setTab(key)} style={[s.navItem, tab === key && s.navActive]}>
      <Ionicons name={icon} size={19} color={tab === key ? C.amber : C.muted} />
      <Text style={[s.navLabel, tab === key && { color: C.amber }]}>{label}</Text>
    </Pressable>)}
  </View>;

  return <SafeAreaView style={s.safe}>
    <StatusBar style="light" />
    <View style={s.root}>
      <Header />
      <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
        {tab === "home" ? <>
          <View style={s.connectionRow}>
            <View style={s.connectionLeft}><View style={s.offlineDot} /><View><Text style={s.connectionTitle}>Dispositivo non associato</Text><Text style={s.connectionSub}>Wi-Fi integrato · in attesa di configurazione</Text></View></View>
            <Ionicons name="wifi-outline" color={C.muted} size={20} />
          </View>
          <View style={s.hero}>
            <View style={s.heroTop}><View><Text style={s.eyebrow}>STATO STUFA</Text><Text style={s.heroStatus}>{statusLabel}</Text></View><View style={s.flameCircle}><Ionicons name="flame" size={28} color={C.amber} /></View></View>
            <View style={s.tempBlock}><Text style={s.tempNumber}>{tempLabel}°</Text><Text style={s.tempCaption}>TEMPERATURA AMBIENTE · VALORE DEMO</Text></View>
            <View style={s.heroDivider} />
            <View style={s.heroBottom}><View><Text style={s.smallMuted}>Temperatura impostata</Text><Text style={s.targetText}>{target}°C</Text></View><View style={s.adjustRow}>
              <Pressable style={s.adjustButton} onPress={() => setTarget(v => Math.max(10, v - 0.5))}><Ionicons name="remove" size={20} color={C.text} /></Pressable>
              <Pressable style={s.adjustButton} onPress={() => setTarget(v => Math.min(30, v + 0.5))}><Ionicons name="add" size={20} color={C.text} /></Pressable>
            </View></View>
          </View>
          <View style={s.commandRow}>
            <Pressable style={[s.mainCommand, enabled && s.stopCommand]} onPress={() => { setEnabled(v => !v); action(enabled ? "Richiesta di spegnimento" : "Richiesta di accensione"); }}>
              <Ionicons name="power" size={21} color="#101820" /><Text style={s.mainCommandText}>{enabled ? "SPEGNI" : "ACCENDI"}</Text>
            </Pressable>
            <Pressable style={s.secondaryCommand} onPress={() => action("Aggiornamento stato richiesto")}><Ionicons name="refresh" size={20} color={C.text} /><Text style={s.secondaryText}>AGGIORNA</Text></Pressable>
          </View>
          <SectionTitle title="PARAMETRI DI FUNZIONAMENTO" right="DATI DEMO" />
          <View style={s.metricsGrid}>
            <Metric icon="flame-outline" label="Potenza" value={String(power)} unit="/ 5" />
            <Metric icon="thermometer-outline" label="Fumi" value="--" unit="°C" accent={C.blue} />
            <Metric icon="speedometer-outline" label="Ventilazione" value="--" unit="%" accent={C.blue} />
            <Metric icon="leaf-outline" label="Modalità" value={eco ? "ECO" : "AUTO"} accent={C.green} />
          </View>
          <View style={s.panel}>
            <View style={s.panelHeader}><Text style={s.panelTitle}>Livello di potenza</Text><Text style={s.panelValue}>{power} / 5</Text></View>
            <View style={s.powerRow}>{[1,2,3,4,5].map(n => <Pressable key={n} onPress={() => { setPower(n); action("Livello potenza impostato a " + n); }} style={[s.powerSegment, n <= power && s.powerSelected]}><Text style={[s.powerNumber, n <= power && { color: "#101820" }]}>{n}</Text></Pressable>)}</View>
            <Text style={s.helper}>Selezione dimostrativa: controllo hardware non ancora disponibile.</Text>
          </View>
          <View style={s.notice}><Ionicons name="information-circle-outline" size={18} color={C.amber} /><Text style={s.noticeText}>{notice}</Text></View>
        </> : null}

        {tab === "program" ? <>
          <SectionTitle title="PROGRAMMAZIONE SETTIMANALE" right="TIMER" />
          <View style={s.panel}>
            <View style={s.panelHeader}><View><Text style={s.panelTitle}>Programmazione automatica</Text><Text style={s.helper}>Attiva o disattiva la pianificazione (demo)</Text></View><Switch value={schedule} onValueChange={setSchedule} trackColor={{ false: C.line, true: "#9B672D" }} thumbColor={schedule ? C.amber : "#81909D"} /></View>
            {["Lunedì – Venerdì", "Sabato", "Domenica"].map((day, i) => <View key={day} style={s.scheduleRow}><View><Text style={s.scheduleDay}>{day}</Text><Text style={s.scheduleTime}>{i === 2 ? "08:00 – 10:30  ·  17:00 – 22:00" : "06:30 – 09:00  ·  17:30 – 23:00"}</Text></View><Ionicons name="chevron-forward" color={C.muted} size={18} /></View>)}
          </View>
          <View style={s.notice}><Ionicons name="information-circle-outline" size={18} color={C.amber} /><Text style={s.noticeText}>Orari di esempio. Nessuna programmazione è stata inviata alla stufa.</Text></View>
        </> : null}

        {tab === "history" ? <>
          <SectionTitle title="STORICO E DIAGNOSTICA" right="ULTIME 24H" />
          <View style={s.metricsGrid}><Metric icon="thermometer" label="Media ambiente" value="19.2" unit="°C" /><Metric icon="time-outline" label="Ore lavoro" value="--" unit="h" /><Metric icon="alert-circle-outline" label="Allarmi" value="0" accent={C.green} /><Metric icon="flame" label="Consumo" value="--" unit="kg" /></View>
          <View style={s.panel}><Text style={s.panelTitle}>Registro eventi</Text><View style={s.eventRow}><View style={s.eventIcon}><Ionicons name="information" color={C.blue} size={16} /></View><View><Text style={s.eventTitle}>Anteprima inizializzata</Text><Text style={s.eventTime}>Oggi · dati dimostrativi</Text></View></View><View style={s.eventRow}><View style={s.eventIcon}><Ionicons name="wifi" color={C.muted} size={16} /></View><View><Text style={s.eventTitle}>Dispositivo non ancora associato</Text><Text style={s.eventTime}>In attesa della configurazione in loco</Text></View></View></View>
        </> : null}

        {tab === "settings" ? <>
          <SectionTitle title="SISTEMA E CONNESSIONE" />
          <View style={s.panel}>
            {[["Modello","Jolly Mec i-Dea 2 Angolo"],["Interfaccia","Wi-Fi integrato"],["Rete","FRITZ!Box 7590 AX · 2,4 GHz"],["Connessione","Non configurata"],["Firmware","Da rilevare"]].map(([a,b]) => <View key={a} style={s.settingRow}><Text style={s.settingLabel}>{a}</Text><Text style={s.settingValue}>{b}</Text></View>)}
            <View style={s.settingRow}><Text style={s.settingLabel}>Modalità ECO</Text><Switch value={eco} onValueChange={setEco} trackColor={{ false: C.line, true: "#9B672D" }} thumbColor={eco ? C.amber : "#81909D"} /></View>
          </View>
          <View style={s.notice}><Ionicons name="shield-checkmark-outline" size={18} color={C.green} /><Text style={s.noticeText}>Sicurezza: i comandi sono solo dimostrativi finché non sarà verificata un'interfaccia ufficiale e sicura.</Text></View>
        </> : null}
        <Text style={s.footer}>JOLLY HOME · VERSIONE PROTOTIPO 0.1</Text>
      </ScrollView>
      <Nav />
    </View>
  </SafeAreaView>;
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg, paddingTop: Platform.OS === "android" ? 0 : 0 },
  root: { flex: 1, backgroundColor: C.bg },
  header: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 16, flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderBottomWidth: 1, borderBottomColor: C.line },
  brand: { color: C.text, fontSize: 22, fontWeight: "900", letterSpacing: 1.8 },
  subtitle: { color: C.muted, fontSize: 9, letterSpacing: 1.2, marginTop: 4, fontWeight: "700" },
  headerRight: { flexDirection: "row", alignItems: "center", gap: 10 },
  demoPill: { borderWidth: 1, borderColor: "#76552F", borderRadius: 20, paddingHorizontal: 9, paddingVertical: 5, flexDirection: "row", alignItems: "center", gap: 6 },
  demoDot: { width: 6, height: 6, borderRadius: 4, backgroundColor: C.amber },
  demoText: { color: C.amber, fontSize: 9, fontWeight: "900", letterSpacing: 1 },
  avatar: { width: 36, height: 36, borderRadius: 12, backgroundColor: C.panel2, alignItems: "center", justifyContent: "center" },
  content: { padding: 18, paddingBottom: 28, gap: 15 },
  connectionRow: { padding: 13, borderRadius: 13, backgroundColor: C.panel, borderWidth: 1, borderColor: C.line, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  connectionLeft: { flexDirection: "row", alignItems: "center", gap: 10 },
  offlineDot: { width: 9, height: 9, borderRadius: 6, backgroundColor: C.red },
  connectionTitle: { color: C.text, fontSize: 12, fontWeight: "800" },
  connectionSub: { color: C.muted, fontSize: 10, marginTop: 3 },
  hero: { borderRadius: 20, backgroundColor: "#192633", padding: 19, borderWidth: 1, borderColor: "#344656" },
  heroTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  eyebrow: { color: C.muted, fontSize: 9, fontWeight: "900", letterSpacing: 1.6 },
  heroStatus: { color: C.amber, fontSize: 11, fontWeight: "900", marginTop: 6, letterSpacing: 0.7 },
  flameCircle: { width: 48, height: 48, borderRadius: 16, backgroundColor: "#3A2D20", alignItems: "center", justifyContent: "center" },
  tempBlock: { alignItems: "center", paddingVertical: 19 },
  tempNumber: { color: C.text, fontSize: 64, fontWeight: "200", letterSpacing: -3 },
  tempCaption: { color: C.muted, fontSize: 9, fontWeight: "800", letterSpacing: 1.1, marginTop: 1 },
  heroDivider: { height: 1, backgroundColor: "#354655" },
  heroBottom: { paddingTop: 15, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  smallMuted: { color: C.muted, fontSize: 10 },
  targetText: { color: C.text, fontSize: 22, fontWeight: "800", marginTop: 3 },
  adjustRow: { flexDirection: "row", gap: 8 },
  adjustButton: { width: 38, height: 38, borderRadius: 11, backgroundColor: "#2B3B49", alignItems: "center", justifyContent: "center" },
  commandRow: { flexDirection: "row", gap: 10 },
  mainCommand: { flex: 1.2, borderRadius: 13, backgroundColor: C.amber, minHeight: 52, flexDirection: "row", gap: 9, alignItems: "center", justifyContent: "center" },
  stopCommand: { backgroundColor: C.red },
  mainCommandText: { color: "#101820", fontSize: 12, fontWeight: "900", letterSpacing: 1 },
  secondaryCommand: { flex: 1, borderRadius: 13, backgroundColor: C.panel2, borderWidth: 1, borderColor: C.line, minHeight: 52, flexDirection: "row", gap: 8, alignItems: "center", justifyContent: "center" },
  secondaryText: { color: C.text, fontSize: 10, fontWeight: "800", letterSpacing: 0.7 },
  sectionTitle: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 4 },
  sectionText: { color: C.muted, fontSize: 10, fontWeight: "900", letterSpacing: 1.25 },
  sectionRight: { color: C.amber, fontSize: 9, fontWeight: "900", letterSpacing: 0.8 },
  metricsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  metric: { width: "48.1%", flexGrow: 1, backgroundColor: C.panel, borderRadius: 14, padding: 14, borderWidth: 1, borderColor: C.line, minHeight: 90 },
  metricTop: { flexDirection: "row", alignItems: "center", gap: 7 },
  metricLabel: { color: C.muted, fontSize: 10, fontWeight: "700" },
  metricValueRow: { flexDirection: "row", alignItems: "baseline", gap: 4, marginTop: 9 },
  metricValue: { color: C.text, fontSize: 25, fontWeight: "800" },
  metricUnit: { color: C.muted, fontSize: 11, fontWeight: "600" },
  panel: { backgroundColor: C.panel, borderRadius: 15, borderWidth: 1, borderColor: C.line, padding: 15, gap: 13 },
  panelHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  panelTitle: { color: C.text, fontSize: 13, fontWeight: "800" },
  panelValue: { color: C.amber, fontSize: 13, fontWeight: "900" },
  powerRow: { flexDirection: "row", gap: 7 },
  powerSegment: { flex: 1, height: 36, borderRadius: 8, backgroundColor: C.panel2, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: C.line },
  powerSelected: { backgroundColor: C.amber, borderColor: C.amber },
  powerNumber: { color: C.muted, fontSize: 12, fontWeight: "900" },
  helper: { color: C.muted, fontSize: 10, lineHeight: 15 },
  notice: { backgroundColor: "#2B241A", borderWidth: 1, borderColor: "#5B4529", padding: 12, borderRadius: 12, flexDirection: "row", gap: 9, alignItems: "flex-start" },
  noticeText: { color: "#E9C99D", fontSize: 10, lineHeight: 15, flex: 1 },
  scheduleRow: { borderTopWidth: 1, borderTopColor: C.line, paddingTop: 13, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  scheduleDay: { color: C.text, fontSize: 12, fontWeight: "800" },
  scheduleTime: { color: C.muted, fontSize: 10, marginTop: 4 },
  eventRow: { flexDirection: "row", alignItems: "center", gap: 10, borderTopWidth: 1, borderTopColor: C.line, paddingTop: 12 },
  eventIcon: { width: 30, height: 30, borderRadius: 9, backgroundColor: C.panel2, alignItems: "center", justifyContent: "center" },
  eventTitle: { color: C.text, fontSize: 11, fontWeight: "700" },
  eventTime: { color: C.muted, fontSize: 10, marginTop: 3 },
  settingRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", borderBottomWidth: 1, borderBottomColor: C.line, paddingVertical: 9, gap: 10 },
  settingLabel: { color: C.muted, fontSize: 11 },
  settingValue: { color: C.text, fontSize: 11, fontWeight: "700", textAlign: "right", flexShrink: 1 },
  footer: { color: "#647484", fontSize: 9, fontWeight: "800", letterSpacing: 1, textAlign: "center", paddingVertical: 8 },
  nav: { flexDirection: "row", backgroundColor: "#101923", borderTopWidth: 1, borderTopColor: C.line, paddingTop: 9, paddingBottom: Platform.OS === "ios" ? 8 : 10, paddingHorizontal: 8 },
  navItem: { flex: 1, alignItems: "center", gap: 4, paddingVertical: 4, borderRadius: 10 },
  navActive: { backgroundColor: "#202C38" },
  navLabel: { color: C.muted, fontSize: 9, fontWeight: "700" }
});