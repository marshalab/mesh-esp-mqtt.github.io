import { useState } from "react";

// ─── Icons (inline SVG components) ──────────────────────────────────────────
const ChevronDown = ({ open }: { open: boolean }) => (
  <svg
    className={`w-5 h-5 transition-transform duration-300 ${open ? "rotate-180" : ""}`}
    fill="none" stroke="currentColor" viewBox="0 0 24 24"
  >
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
  </svg>
);


const IconCode = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
  </svg>
);

const IconWarn = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
  </svg>
);
const IconCheck = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
  </svg>
);
const IconX = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
  </svg>
);
const IconArrow = () => (
  <svg className="w-4 h-4 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
  </svg>
);
const IconGithub = () => (
  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
    <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
  </svg>
);

// ─── Types ───────────────────────────────────────────────────────────────────
interface Section {
  id: string;
  title: string;
  emoji: string;
}

interface Tab {
  id: string;
  label: string;
}

// ─── Data ────────────────────────────────────────────────────────────────────
const SECTIONS: Section[] = [
  { id: "overview", title: "Обзор задачи", emoji: "🎯" },
  { id: "protocols", title: "Протоколы обнаружения", emoji: "📡" },
  { id: "brokers", title: "MQTT-брокеры для ESP32", emoji: "⚙️" },
  { id: "strategies", title: "Стратегии синхронизации", emoji: "🔄" },
  { id: "homespan", title: "Что взять из HomeSpan", emoji: "🏠" },
  { id: "recommendation", title: "Моя рекомендация", emoji: "🏆" },
  { id: "code", title: "Примеры кода", emoji: "💻" },
  { id: "diagram", title: "Архитектурная схема", emoji: "🗺️" },
];

// ─── Code snippets ────────────────────────────────────────────────────────────
const CODE_MDNS_ANNOUNCE = `// ─── mDNS + DNS-SD: регистрация брокера в сети ───
#include <ESPmDNS.h>
#include <WiFi.h>

void setupMDNS(const char* hostname, uint16_t mqttPort) {
  if (!MDNS.begin(hostname)) {
    Serial.println("[mDNS] Ошибка запуска");
    return;
  }
  // Регистрируем MQTT-сервис для DNS-SD
  MDNS.addService("mqtt", "tcp", mqttPort);
  
  // TXT-записи: метаданные устройства
  MDNS.addServiceTxt("mqtt", "tcp", "version", "1.0");
  MDNS.addServiceTxt("mqtt", "tcp", "device",  "esp32-broker");
  MDNS.addServiceTxt("mqtt", "tcp", "topics",  "sensors,actuators");
  
  Serial.printf("[mDNS] Брокер: %s.local:%d\\n", hostname, mqttPort);
}`;

const CODE_MDNS_DISCOVER = `// ─── mDNS: поиск всех брокеров в сети ───
#include <ESPmDNS.h>

struct BrokerInfo {
  String host;
  IPAddress ip;
  uint16_t port;
};

std::vector<BrokerInfo> discoverBrokers() {
  std::vector<BrokerInfo> found;
  
  int n = MDNS.queryService("mqtt", "tcp");
  Serial.printf("[mDNS] Найдено брокеров: %d\\n", n);
  
  for (int i = 0; i < n; i++) {
    BrokerInfo b;
    b.host = MDNS.hostname(i);
    b.ip   = MDNS.IP(i);
    b.port = MDNS.port(i);
    found.push_back(b);
    Serial.printf("  → %s (%s):%d\\n",
      b.host.c_str(), b.ip.toString().c_str(), b.port);
  }
  return found;
}`;

const CODE_ELECTION = `// ─── Выбор мастер-брокера (Bully-like алгоритм через UDP) ───
// Каждый ESP32 имеет "вес" = MAC-адрес (uint64)
// Побеждает тот, у кого вес максимальный

#include <WiFiUdp.h>
WiFiUdp udp;
const int ELECTION_PORT = 4791;
const int ELECTION_TIMEOUT_MS = 3000;

uint64_t myWeight = 0; // заполняется из MAC
bool isMaster = false;

void runElection() {
  // Шаг 1: широковещание своего веса
  uint8_t buf[8];
  memcpy(buf, &myWeight, 8);
  udp.beginPacket(IPAddress(255,255,255,255), ELECTION_PORT);
  udp.write(buf, 8);
  udp.endPacket();

  // Шаг 2: слушаем ответы
  uint64_t maxWeight = myWeight;
  unsigned long deadline = millis() + ELECTION_TIMEOUT_MS;
  
  while (millis() < deadline) {
    int size = udp.parsePacket();
    if (size == 8) {
      uint64_t peer = 0;
      udp.read((uint8_t*)&peer, 8);
      if (peer > maxWeight) maxWeight = peer;
    }
  }
  
  isMaster = (maxWeight == myWeight);
  Serial.printf("[Election] Я %s\\n", isMaster ? "МАСТЕР" : "КЛИЕНТ");
}`;

const CODE_BRIDGE = `// ─── MQTT Bridge: синхронизация топиков между брокерами ───
// Концепция: подписываемся на локальный брокер,
// пробрасываем сообщения на удалённый (и наоборот)

#include <PubSubClient.h>
WiFiClient localNet, remoteNet;
PubSubClient localClient(localNet);   // наш брокер
PubSubClient remoteClient(remoteNet); // найденный брокер

const char* BRIDGE_TOPICS[] = {
  "sensors/#",
  "actuators/#",
  "status/#"
};

// Callback локального брокера → пробрасываем на remote
void onLocalMessage(char* topic, byte* payload, unsigned int len) {
  // Фильтр: не пробрасываем сообщения, пришедшие с remote
  // (используем prefix "_bridge_" для маркировки)
  if (String(topic).startsWith("_bridge_")) return;
  
  String bridgeTopic = "_bridge_/" + String(topic);
  remoteClient.publish(bridgeTopic.c_str(), payload, len, true);
}

// Callback remote → пробрасываем на локальный
void onRemoteMessage(char* topic, byte* payload, unsigned int len) {
  String origTopic = String(topic).substring(9); // убираем "_bridge_/"
  localClient.publish(origTopic.c_str(), payload, len, true);
}

void setupBridge(IPAddress remoteIP, uint16_t remotePort) {
  localClient.setCallback(onLocalMessage);
  remoteClient.setServer(remoteIP, remotePort);
  remoteClient.setCallback(onRemoteMessage);
  
  if (remoteClient.connect("bridge-client")) {
    for (auto& t : BRIDGE_TOPICS)
      remoteClient.subscribe(("_bridge_/" + String(t)).c_str());
    Serial.println("[Bridge] Соединение установлено");
  }
}`;

const CODE_FULL_SKETCH = `// ─── Полный скетч: ESP32 Self-Organizing MQTT Network ───
#include <WiFi.h>
#include <ESPmDNS.h>
#include <WiFiUdp.h>
#include <PubSubClient.h>
// Брокер: TinyMqtt или EmbeddedMqttBroker (см. секцию брокеры)
#include <TinyMqtt.h>

// ── Конфигурация ──────────────────────────────────────
const char*  WIFI_SSID   = "YourSSID";
const char*  WIFI_PASS   = "YourPassword";
const uint16_t BROKER_PORT = 1883;
const char*  HOSTNAME    = nullptr; // авто: "esp32-AABBCC"

// ── Глобальные объекты ────────────────────────────────
MqttBroker broker(BROKER_PORT);
MqttClient localPub(&broker);   // публикует локально
WiFiClient wfc;
PubSubClient bridge(wfc);

String deviceHostname;

// ── Утилиты ───────────────────────────────────────────
String buildHostname() {
  uint8_t mac[6]; WiFi.macAddress(mac);
  char buf[32];
  snprintf(buf, sizeof(buf), "esp32-%02X%02X%02X", mac[3], mac[4], mac[5]);
  return String(buf);
}

// ── Setup ─────────────────────────────────────────────
void setup() {
  Serial.begin(115200);
  
  WiFi.begin(WIFI_SSID, WIFI_PASS);
  while (WiFi.status() != WL_CONNECTED) { delay(300); Serial.print("."); }
  Serial.printf("\\nIP: %s\\n", WiFi.localIP().toString().c_str());
  
  deviceHostname = HOSTNAME ? String(HOSTNAME) : buildHostname();
  
  // 1. Запуск локального брокера
  broker.begin();
  Serial.printf("[Broker] Запущен на порту %d\\n", BROKER_PORT);
  
  // 2. mDNS-анонс
  MDNS.begin(deviceHostname.c_str());
  MDNS.addService("mqtt", "tcp", BROKER_PORT);
  MDNS.addServiceTxt("mqtt", "tcp", "id", deviceHostname.c_str());
  
  // 3. Поиск других брокеров и подключение bridge
  delay(2000); // дать время на mDNS propagation
  discoverAndBridge();
}

void discoverAndBridge() {
  int n = MDNS.queryService("mqtt", "tcp");
  for (int i = 0; i < n; i++) {
    String peerHost = MDNS.hostname(i);
    if (peerHost == deviceHostname) continue; // пропускаем себя
    
    IPAddress peerIP = MDNS.IP(i);
    uint16_t  peerPort = MDNS.port(i);
    
    Serial.printf("[Bridge] → %s (%s):%d\\n",
      peerHost.c_str(), peerIP.toString().c_str(), peerPort);
    
    bridge.setServer(peerIP, peerPort);
    bridge.setCallback([](char* t, byte* p, unsigned int l) {
      // Пришло с peer → публикуем локально
      localPub.publish(t, (char*)p, false);
    });
    
    if (bridge.connect(("bridge-" + deviceHostname).c_str())) {
      bridge.subscribe("sensors/#");
      bridge.subscribe("actuators/#");
    }
    break; // для простоты — один bridge; для mesh — цикл по всем
  }
}

// ── Loop ──────────────────────────────────────────────
void loop() {
  broker.loop();   // обслуживание локального брокера
  bridge.loop();   // поддержание bridge-соединения
  
  // Переподключение bridge при разрыве
  if (!bridge.connected()) {
    static unsigned long lastRetry = 0;
    if (millis() - lastRetry > 10000) {
      lastRetry = millis();
      discoverAndBridge();
    }
  }
}`;

// ─── Sub-components ───────────────────────────────────────────────────────────

function CodeBlock({ code, lang = "cpp" }: { code: string; lang?: string }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <div className="relative rounded-xl overflow-hidden border border-gray-700 bg-gray-950 my-4">
      <div className="flex items-center justify-between px-4 py-2 bg-gray-800 border-b border-gray-700">
        <span className="text-xs text-gray-400 font-mono">{lang}</span>
        <button
          onClick={copy}
          className="text-xs text-gray-400 hover:text-emerald-400 transition-colors flex items-center gap-1"
        >
          {copied ? (
            <><IconCheck /><span>Скопировано!</span></>
          ) : (
            <><IconCode /><span>Копировать</span></>
          )}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 text-sm leading-relaxed text-gray-200 font-mono whitespace-pre">
        <code>{code}</code>
      </pre>
    </div>
  );
}

function Badge({ children, color = "blue" }: { children: React.ReactNode; color?: string }) {
  const colors: Record<string, string> = {
    blue: "bg-blue-500/20 text-blue-300 border-blue-500/40",
    green: "bg-emerald-500/20 text-emerald-300 border-emerald-500/40",
    yellow: "bg-yellow-500/20 text-yellow-300 border-yellow-500/40",
    red: "bg-red-500/20 text-red-300 border-red-500/40",
    purple: "bg-purple-500/20 text-purple-300 border-purple-500/40",
    cyan: "bg-cyan-500/20 text-cyan-300 border-cyan-500/40",
    orange: "bg-orange-500/20 text-orange-300 border-orange-500/40",
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${colors[color]}`}>
      {children}
    </span>
  );
}

function ProCon({ pros, cons }: { pros: string[]; cons: string[] }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3">
      <div className="space-y-1.5">
        {pros.map((p, i) => (
          <div key={i} className="flex items-start gap-2 text-sm text-emerald-300">
            <span className="mt-0.5 text-emerald-400 shrink-0"><IconCheck /></span>
            <span>{p}</span>
          </div>
        ))}
      </div>
      <div className="space-y-1.5">
        {cons.map((c, i) => (
          <div key={i} className="flex items-start gap-2 text-sm text-red-300">
            <span className="mt-0.5 text-red-400 shrink-0"><IconX /></span>
            <span>{c}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Accordion({ title, children, defaultOpen = false }: {
  title: React.ReactNode; children: React.ReactNode; defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border border-gray-700 rounded-xl overflow-hidden mb-3">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-5 py-4 bg-gray-800/60 hover:bg-gray-800 transition-colors text-left"
      >
        <span className="font-semibold text-white">{title}</span>
        <ChevronDown open={open} />
      </button>
      {open && (
        <div className="px-5 py-4 bg-gray-900/40 text-gray-300 text-sm leading-relaxed">
          {children}
        </div>
      )}
    </div>
  );
}

function SectionCard({ id, emoji, title, children }: {
  id: string; emoji: string; title: string; children: React.ReactNode;
}) {
  return (
    <section id={id} className="mb-10 scroll-mt-20">
      <div className="flex items-center gap-3 mb-5">
        <span className="text-3xl">{emoji}</span>
        <h2 className="text-2xl font-bold text-white">{title}</h2>
      </div>
      {children}
    </section>
  );
}

// ─── Network Diagram ──────────────────────────────────────────────────────────
function NetworkDiagram() {
  return (
    <div className="bg-gray-950 border border-gray-700 rounded-2xl p-6 overflow-x-auto">
      <svg viewBox="0 0 780 380" className="w-full max-w-3xl mx-auto" style={{ minWidth: 480 }}>
        {/* Grid lines */}
        <defs>
          <marker id="arr" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
            <path d="M0,0 L0,6 L8,3 z" fill="#34d399" />
          </marker>
          <marker id="arrb" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
            <path d="M0,0 L0,6 L8,3 z" fill="#60a5fa" />
          </marker>
          <marker id="arrg" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
            <path d="M0,0 L0,6 L8,3 z" fill="#a78bfa" />
          </marker>
          <radialGradient id="nodeGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#1d4ed8" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#1e1b4b" stopOpacity="0.9" />
          </radialGradient>
          <radialGradient id="masterGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#065f46" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#0f172a" stopOpacity="0.9" />
          </radialGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="coloredBlur" />
            <feMerge><feMergeNode in="coloredBlur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>

        {/* WiFi cloud / router */}
        <ellipse cx="390" cy="45" rx="80" ry="28" fill="#1e293b" stroke="#475569" strokeWidth="1.5" />
        <text x="390" y="40" textAnchor="middle" fill="#94a3b8" fontSize="11" fontFamily="monospace">WiFi Router</text>
        <text x="390" y="56" textAnchor="middle" fill="#64748b" fontSize="10" fontFamily="monospace">192.168.1.1</text>

        {/* ESP32 Master Node */}
        <g filter="url(#glow)">
          <rect x="290" y="130" width="200" height="90" rx="14" fill="url(#masterGrad)" stroke="#34d399" strokeWidth="2" />
        </g>
        <text x="390" y="158" textAnchor="middle" fill="#34d399" fontSize="12" fontWeight="bold" fontFamily="monospace">ESP32 #1 — МАСТЕР</text>
        <text x="390" y="176" textAnchor="middle" fill="#6ee7b7" fontSize="10" fontFamily="monospace">MQTT Broker :1883</text>
        <text x="390" y="192" textAnchor="middle" fill="#a7f3d0" fontSize="10" fontFamily="monospace">mDNS: esp32-AA.local</text>
        <text x="390" y="208" textAnchor="middle" fill="#64748b" fontSize="9" fontFamily="monospace">IP: 192.168.1.101</text>

        {/* ESP32 Node 2 */}
        <rect x="60" y="270" width="180" height="80" rx="12" fill="url(#nodeGrad)" stroke="#60a5fa" strokeWidth="1.5" />
        <text x="150" y="296" textAnchor="middle" fill="#93c5fd" fontSize="11" fontWeight="bold" fontFamily="monospace">ESP32 #2</text>
        <text x="150" y="312" textAnchor="middle" fill="#bfdbfe" fontSize="10" fontFamily="monospace">MQTT Broker :1883</text>
        <text x="150" y="328" textAnchor="middle" fill="#bfdbfe" fontSize="9" fontFamily="monospace">esp32-BB.local</text>
        <text x="150" y="342" textAnchor="middle" fill="#64748b" fontSize="9" fontFamily="monospace">192.168.1.102</text>

        {/* ESP32 Node 3 */}
        <rect x="540" y="270" width="180" height="80" rx="12" fill="url(#nodeGrad)" stroke="#60a5fa" strokeWidth="1.5" />
        <text x="630" y="296" textAnchor="middle" fill="#93c5fd" fontSize="11" fontWeight="bold" fontFamily="monospace">ESP32 #3</text>
        <text x="630" y="312" textAnchor="middle" fill="#bfdbfe" fontSize="10" fontFamily="monospace">MQTT Broker :1883</text>
        <text x="630" y="328" textAnchor="middle" fill="#bfdbfe" fontSize="9" fontFamily="monospace">esp32-CC.local</text>
        <text x="630" y="342" textAnchor="middle" fill="#64748b" fontSize="9" fontFamily="monospace">192.168.1.103</text>

        {/* Router → Master */}
        <line x1="390" y1="73" x2="390" y2="128" stroke="#475569" strokeWidth="1.5" strokeDasharray="5,3" markerEnd="url(#arr)" />

        {/* Master ↔ Node2 (Bridge) */}
        <path d="M 290 185 Q 200 220 240 270" stroke="#60a5fa" strokeWidth="1.5" fill="none" strokeDasharray="6,3" markerEnd="url(#arrb)" />
        <path d="M 240 270 Q 200 220 290 185" stroke="#60a5fa" strokeWidth="1.5" fill="none" strokeDasharray="6,3" markerEnd="url(#arrb)" />

        {/* Master ↔ Node3 (Bridge) */}
        <path d="M 490 185 Q 580 220 540 270" stroke="#60a5fa" strokeWidth="1.5" fill="none" strokeDasharray="6,3" markerEnd="url(#arrb)" />
        <path d="M 540 270 Q 580 220 490 185" stroke="#60a5fa" strokeWidth="1.5" fill="none" strokeDasharray="6,3" markerEnd="url(#arrb)" />

        {/* Node2 ↔ Node3 (optional direct) */}
        <path d="M 240 315 Q 390 370 540 315" stroke="#a78bfa" strokeWidth="1" fill="none" strokeDasharray="4,4" markerEnd="url(#arrg)" />

        {/* mDNS labels */}
        <rect x="160" y="210" width="100" height="18" rx="4" fill="#1e293b" stroke="#334155" strokeWidth="1" />
        <text x="210" y="223" textAnchor="middle" fill="#64748b" fontSize="9" fontFamily="monospace">mDNS discover</text>

        <rect x="510" y="210" width="100" height="18" rx="4" fill="#1e293b" stroke="#334155" strokeWidth="1" />
        <text x="560" y="223" textAnchor="middle" fill="#64748b" fontSize="9" fontFamily="monospace">mDNS discover</text>

        {/* MQTT Bridge label */}
        <rect x="200" y="230" width="80" height="16" rx="3" fill="#172554" stroke="#3b82f6" strokeWidth="1" />
        <text x="240" y="242" textAnchor="middle" fill="#93c5fd" fontSize="9" fontFamily="monospace">MQTT Bridge</text>

        <rect x="500" y="230" width="80" height="16" rx="3" fill="#172554" stroke="#3b82f6" strokeWidth="1" />
        <text x="540" y="242" textAnchor="middle" fill="#93c5fd" fontSize="9" fontFamily="monospace">MQTT Bridge</text>

        {/* Topics label */}
        <rect x="310" y="355" width="160" height="18" rx="4" fill="#1e293b" stroke="#334155" strokeWidth="1" />
        <text x="390" y="368" textAnchor="middle" fill="#a78bfa" fontSize="9" fontFamily="monospace">sensors/# actuators/#</text>
      </svg>

      <div className="flex flex-wrap justify-center gap-5 mt-4">
        {[
          { color: "bg-emerald-500", label: "Мастер-брокер" },
          { color: "bg-blue-500", label: "MQTT Bridge (sync)" },
          { color: "bg-purple-500", label: "Прямой топик" },
          { color: "bg-gray-500", label: "WiFi / mDNS" },
        ].map(({ color, label }) => (
          <div key={label} className="flex items-center gap-2 text-xs text-gray-400">
            <span className={`w-3 h-3 rounded-full ${color}`} />
            {label}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [activeTab, setActiveTab] = useState<string>("mdns");
  const [codeTab, setCodeTab] = useState<string>("mdns-announce");

  const protocolTabs: Tab[] = [
    { id: "mdns", label: "mDNS / DNS-SD" },
    { id: "upnp", label: "UPnP / SSDP" },
    { id: "dds", label: "DDS" },
    { id: "snmp", label: "SNMP" },
    { id: "espnow", label: "ESP-NOW" },
    { id: "coap", label: "CoAP" },
  ];

  const codeTabs: Tab[] = [
    { id: "mdns-announce", label: "mDNS анонс" },
    { id: "mdns-discover", label: "mDNS поиск" },
    { id: "election", label: "Выбор мастера" },
    { id: "bridge", label: "MQTT Bridge" },
    { id: "full", label: "Полный скетч" },
  ];

  const brokers = [
    {
      name: "TinyMqtt",
      link: "https://github.com/hsaturn/TinyMqtt",
      stars: "★★★★",
      pros: ["Arduino core, лёгкая интеграция", "Брокер + клиент в одной библиотеке", "ESP8266 / ESP32", "Активная разработка"],
      cons: ["Нет FreeRTOS-задач", "Ограниченный QoS", "Ограничено ~10 клиентов"],
      badge: "Рекомендовано",
      badgeColor: "green",
    },
    {
      name: "EmbeddedMqttBroker",
      link: "https://github.com/alexCajas/EmbeddedMqttBroker",
      stars: "★★★★★",
      pros: ["FreeRTOS + event-driven", "Dual-core поддержка", "QoS 0/1/2", "Отличная документация"],
      cons: ["Только ESP32", "Сложнее в настройке", "Больше расход RAM"],
      badge: "Производительно",
      badgeColor: "purple",
    },
    {
      name: "Mongoose (esp-idf)",
      link: "https://github.com/nopnop2002/esp-idf-mqtt-broker",
      stars: "★★★★",
      pros: ["ESP-IDF нативный", "HTTP + MQTT в одном", "Проверенный в проде"],
      cons: ["Только ESP-IDF (не Arduino)", "Сложная настройка", "Большой binary"],
      badge: "Для ESP-IDF",
      badgeColor: "orange",
    },
    {
      name: "uMQTTBroker",
      link: "https://github.com/martin-ger/uMQTTBroker",
      stars: "★★★",
      pros: ["Простота", "Легковесный"],
      cons: ["Устаревший (2017)", "Слабая поддержка ESP32", "Нет активной разработки"],
      badge: "Устарел",
      badgeColor: "red",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100">
      {/* ── Hero ── */}
      <div className="relative overflow-hidden border-b border-gray-800">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-950/60 via-gray-950 to-emerald-950/40" />
        {/* Grid pattern */}
        <div className="absolute inset-0 opacity-10"
          style={{ backgroundImage: "radial-gradient(circle, #60a5fa 1px, transparent 1px)", backgroundSize: "40px 40px" }} />
        <div className="relative max-w-5xl mx-auto px-4 py-14">
          <div className="flex items-center gap-3 mb-4">
            <Badge color="green">ESP32</Badge>
            <Badge color="blue">MQTT Mesh</Badge>
            <Badge color="purple">Self-Organizing</Badge>
            <Badge color="cyan">2024</Badge>
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-4 leading-tight">
            ESP32: Само­настраи­ваемая<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-blue-400">
              MQTT-сеть
            </span>
          </h1>
          <p className="text-lg text-gray-400 max-w-2xl mb-6">
            Полный разбор протоколов обнаружения, встроенных MQTT-брокеров и стратегий
            синхронизации топиков между несколькими ESP32 в одной WiFi-сети.
            Что позаимствовать из HomeSpan — и что использовать вместо него.
          </p>
          <div className="flex flex-wrap gap-3">
            {SECTIONS.map(s => (
              <a
                key={s.id}
                href={`#${s.id}`}
                className="px-4 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-sm text-gray-300 hover:text-white transition-all border border-gray-700 hover:border-gray-500"
              >
                {s.emoji} {s.title}
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* ── Content ── */}
      <div className="max-w-5xl mx-auto px-4 py-10">

        {/* ── Обзор задачи ── */}
        <SectionCard id="overview" emoji="🎯" title="Обзор задачи">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            {[
              {
                icon: "🔍", title: "Обнаружение",
                text: "Каждый ESP32 должен автоматически найти другие в LAN без хардкода IP-адресов"
              },
              {
                icon: "⚙️", title: "Брокер на борту",
                text: "Каждый узел поднимает собственный MQTT-брокер — нет центрального сервера"
              },
              {
                icon: "🔄", title: "Синхронизация",
                text: "Топики (sensors/# actuators/#) реплицируются между всеми брокерами"
              },
            ].map(({ icon, title, text }) => (
              <div key={title} className="bg-gray-900 border border-gray-700 rounded-xl p-5">
                <div className="text-3xl mb-3">{icon}</div>
                <h3 className="font-bold text-white mb-2">{title}</h3>
                <p className="text-sm text-gray-400">{text}</p>
              </div>
            ))}
          </div>
          <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4 flex gap-3">
            <span className="text-yellow-400 shrink-0 mt-0.5"><IconWarn /></span>
            <div className="text-sm text-yellow-200">
              <strong>Важно по ресурсам ESP32:</strong> MQTT-брокер + mDNS + TCP-соединения занимают
              ~40–80 KB RAM. При небольшой нагрузке (до 10 клиентов, нечастые сообщения) всё
              отлично умещается. Для высокой нагрузки рассмотрите ESP32-S3 (512KB SRAM) или
              вынесите брокер на RPi Zero.
            </div>
          </div>
        </SectionCard>

        {/* ── Протоколы ── */}
        <SectionCard id="protocols" emoji="📡" title="Протоколы обнаружения">
          {/* Tab bar */}
          <div className="flex flex-wrap gap-1.5 mb-4 bg-gray-900 p-1.5 rounded-xl border border-gray-700">
            {protocolTabs.map(t => (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  activeTab === t.id
                    ? "bg-blue-600 text-white shadow"
                    : "text-gray-400 hover:text-white hover:bg-gray-800"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Tab content */}
          {activeTab === "mdns" && (
            <div className="space-y-4">
              <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Badge color="green">✅ РЕКОМЕНДОВАНО для ESP32</Badge>
                </div>
                <p className="text-sm text-gray-300">
                  <strong className="text-white">mDNS (Multicast DNS)</strong> — RFC 6762. Работает без центрального DNS-сервера.
                  Устройства анонсируют себя в multicast-группе <code className="bg-gray-800 px-1 rounded text-emerald-300">224.0.0.251:5353</code>.
                  <strong className="text-white"> DNS-SD (DNS Service Discovery)</strong> — RFC 6763 — надстройка над mDNS,
                  позволяет объявлять типизированные сервисы (<code className="bg-gray-800 px-1 rounded text-emerald-300">_mqtt._tcp</code>).
                </p>
              </div>
              <ProCon
                pros={[
                  "Встроен в ESP32 Arduino (ESPmDNS)",
                  "Встроен в ESP-IDF (mdns.h)",
                  "Нулевая конфигурация — Zeroconf",
                  "TXT-записи = метаданные (версия, топики, роль)",
                  "Поддержка в iOS/macOS/Linux из коробки",
                  "HomeSpan использует именно mDNS/DNS-SD для HAP",
                ]}
                cons={[
                  "Иногда теряет пакеты в нагруженных WiFi-сетях",
                  "Не все роутеры пропускают multicast",
                  "Windows требует Bonjour/Zeroconf",
                  "Нет гарантии доставки (UDP)",
                ]}
              />
              <div className="text-sm text-gray-400 p-3 bg-gray-900 rounded-lg border border-gray-700">
                <strong className="text-white">Как использует HomeSpan:</strong> анонсирует
                <code className="bg-gray-800 px-1 rounded text-blue-300"> _hap._tcp</code> — Apple HomeKit Accessory Protocol.
                Мы сделаем то же самое с <code className="bg-gray-800 px-1 rounded text-emerald-300">_mqtt._tcp</code>.
              </div>
            </div>
          )}

          {activeTab === "upnp" && (
            <div className="space-y-4">
              <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4">
                <Badge color="yellow">⚠️ Избыточно для ESP32</Badge>
                <p className="text-sm text-gray-300 mt-2">
                  <strong className="text-white">UPnP (Universal Plug and Play)</strong> использует SSDP (Simple Service Discovery Protocol)
                  поверх UDP multicast <code className="bg-gray-800 px-1 rounded text-yellow-300">239.255.255.250:1900</code>,
                  затем XML-описание устройства через HTTP.
                </p>
              </div>
              <ProCon
                pros={[
                  "Широкая поддержка в Windows (нативная)",
                  "Богатые метаданные через XML",
                  "Стандарт для умного дома (DLNA, WeMo)",
                ]}
                cons={[
                  "Очень тяжёлый для ESP32 (XML парсинг, HTTP сервер)",
                  "Нет готовой библиотеки для Arduino ESP32",
                  "Избыточен: XML вместо лёгких TXT-записей mDNS",
                  "Известны проблемы безопасности (открытые порты)",
                  "Не нужен, если всё в одном LAN",
                ]}
              />
              <div className="text-sm text-gray-400 p-3 bg-gray-900 rounded-lg border border-gray-700">
                <strong className="text-white">Вердикт:</strong> Не используйте UPnP на ESP32. mDNS делает то же самое
                с 1/10 затрат. UPnP актуален для управления портами NAT на роутере — это вам не нужно.
              </div>
            </div>
          )}

          {activeTab === "dds" && (
            <div className="space-y-4">
              <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4">
                <Badge color="red">❌ Не подходит для ESP32</Badge>
                <p className="text-sm text-gray-300 mt-2">
                  <strong className="text-white">DDS (Data Distribution Service)</strong> — промышленный middleware от OMG.
                  Используется в ROS2, военных системах, автопилотах. Реализации: FastDDS, CycloneDDS.
                </p>
              </div>
              <ProCon
                pros={[
                  "Мощная модель pub/sub с QoS",
                  "Встроенный Discovery (RTPS)",
                  "Детерминированная доставка",
                  "Масштабируется до тысяч узлов",
                ]}
                cons={[
                  "Минимум 512KB RAM — ESP32 не потянет",
                  "Нет реализации для Arduino/ESP-IDF",
                  "Сложная конфигурация XML",
                  "Избыточен для бытового IoT",
                  "eMCU-DDS существует, но экспериментален",
                ]}
              />
              <div className="text-sm text-gray-400 p-3 bg-gray-900 rounded-lg border border-gray-700">
                <strong className="text-white">Альтернатива духу DDS:</strong> Концепцию топиков/подписок DDS
                реализует MQTT. Для ESP32 MQTT = ваш DDS.
              </div>
            </div>
          )}

          {activeTab === "snmp" && (
            <div className="space-y-4">
              <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4">
                <Badge color="yellow">⚠️ Для мониторинга, не для синхронизации</Badge>
                <p className="text-sm text-gray-300 mt-2">
                  <strong className="text-white">SNMP (Simple Network Management Protocol)</strong> — протокол управления
                  сетевыми устройствами. Работает через GET/SET/TRAP операции с OID-деревом MIB.
                </p>
              </div>
              <ProCon
                pros={[
                  "Лёгкий SNMPv1/v2c протокол",
                  "Есть библиотеки для ESP32 (Arduino-SNMP)",
                  "Стандартный мониторинг в корпоративных сетях",
                  "TRAP = уведомление о событиях",
                ]}
                cons={[
                  "Не pub/sub — нет подписок",
                  "Нет динамического discovery",
                  "SNMPv3 сложен для esp32",
                  "Не для передачи данных приложения",
                ]}
              />
              <div className="text-sm text-gray-400 p-3 bg-gray-900 rounded-lg border border-gray-700">
                <strong className="text-white">Применение в вашем проекте:</strong> SNMP можно добавить
                поверх как инструмент мониторинга — опрос состояния брокеров, статистика топиков,
                вместе с основным транспортом MQTT. Не замена mDNS или MQTT.
              </div>
            </div>
          )}

          {activeTab === "espnow" && (
            <div className="space-y-4">
              <div className="bg-purple-500/10 border border-purple-500/30 rounded-xl p-4">
                <Badge color="purple">🚀 Отличная альтернатива без роутера</Badge>
                <p className="text-sm text-gray-300 mt-2">
                  <strong className="text-white">ESP-NOW</strong> — проприетарный протокол Espressif поверх WiFi
                  на уровне MAC. Прямая P2P-коммуникация без точки доступа. До 20 пиров.
                  <strong className="text-white"> HomeSpan SpanPoint</strong> использует именно ESP-NOW для
                  связи между ESP32-устройствами!
                </p>
              </div>
              <ProCon
                pros={[
                  "Работает без WiFi-роутера",
                  "Латентность 1–2 мс",
                  "Встроен в SDK — нулевые зависимости",
                  "HomeSpan SpanPoint — готовая реализация",
                  "Broadcast по MAC всем пирам",
                  "Экономия RAM: нет TCP/IP стека",
                ]}
                cons={[
                  "Максимум 250 байт на пакет",
                  "Нет QoS, нет гарантии доставки",
                  "Нет нативной концепции топиков",
                  "Нужно знать MAC-адреса пиров (или broadcast)",
                  "Не совместим с IP-стеком одновременно (режим STA)",
                ]}
              />
              <div className="text-sm text-gray-400 p-3 bg-gray-900 rounded-lg border border-gray-700">
                <strong className="text-white">Паттерн HomeSpan:</strong> один ESP32 — шлюз
                (ESP-NOW ↔ WiFi/MQTT). Остальные общаются через ESP-NOW. Отлично для закрытой сети
                без роутера или при нестабильном WiFi.
              </div>
            </div>
          )}

          {activeTab === "coap" && (
            <div className="space-y-4">
              <div className="bg-cyan-500/10 border border-cyan-500/30 rounded-xl p-4">
                <Badge color="cyan">🔮 Перспективно, но нишево</Badge>
                <p className="text-sm text-gray-300 mt-2">
                  <strong className="text-white">CoAP (Constrained Application Protocol)</strong> — RFC 7252.
                  REST-подобный протокол для IoT поверх UDP. Поддерживает Observable ресурсы (аналог подписок).
                  Multicast-обнаружение через <code className="bg-gray-800 px-1 rounded text-cyan-300">/.well-known/core</code>.
                </p>
              </div>
              <ProCon
                pros={[
                  "Встроенный multicast discovery",
                  "Лёгкий (UDP, бинарный заголовок 4 байта)",
                  "CoRE Link Format = самоописание ресурсов",
                  "Библиотека CoopTask/CoAP для Arduino",
                  "Стандарт IETF для M2M",
                ]}
                cons={[
                  "Меньше экосистемы vs MQTT",
                  "Observable не = полноценный pub/sub",
                  "Нет retain messages",
                  "Нужен CoAP-клиент на всех устройствах",
                ]}
              />
              <div className="text-sm text-gray-400 p-3 bg-gray-900 rounded-lg border border-gray-700">
                <strong className="text-white">Когда выбрать CoAP:</strong> если ваша сеть батарейная,
                нужна минимальная RAM, и нет нужды в брокере как таковом. Для вашего случая
                (брокер на борту) MQTT + mDNS проще.
              </div>
            </div>
          )}
        </SectionCard>

        {/* ── Брокеры ── */}
        <SectionCard id="brokers" emoji="⚙️" title="MQTT-брокеры для ESP32">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {brokers.map(b => (
              <div key={b.name} className="bg-gray-900 border border-gray-700 rounded-xl p-5 flex flex-col gap-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-bold text-white text-lg">{b.name}</h3>
                    <div className="text-yellow-400 text-sm mt-0.5">{b.stars}</div>
                  </div>
                  <Badge color={b.badgeColor as any}>{b.badge}</Badge>
                </div>
                <ProCon pros={b.pros} cons={b.cons} />
                <a
                  href={b.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm text-blue-400 hover:text-blue-300 transition-colors mt-auto"
                >
                  <IconGithub /> GitHub <IconArrow />
                </a>
              </div>
            ))}
          </div>

          <div className="mt-6 bg-gray-900 border border-gray-700 rounded-xl p-5">
            <h3 className="font-bold text-white mb-3">📊 Сравнение по ресурсам (примерно)</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-gray-700">
                    {["Брокер", "RAM (idle)", "RAM (10 клиент.)", "Flash", "Max клиент.", "QoS"].map(h => (
                      <th key={h} className="py-2 pr-4 text-gray-400 font-medium whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800">
                  {[
                    ["TinyMqtt", "~20 KB", "~60 KB", "~50 KB", "10–15", "0/1"],
                    ["EmbeddedMqttBroker", "~30 KB", "~80 KB", "~70 KB", "20+", "0/1/2"],
                    ["Mongoose (idf)", "~40 KB", "~100 KB", "~150 KB", "20+", "0/1/2"],
                    ["uMQTTBroker", "~15 KB", "~50 KB", "~40 KB", "8", "0"],
                  ].map(row => (
                    <tr key={row[0]} className="text-gray-300">
                      {row.map((cell, i) => (
                        <td key={i} className={`py-2.5 pr-4 ${i === 0 ? "font-semibold text-white" : ""}`}>
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-gray-500 mt-3">* Значения приблизительные, зависят от конфигурации и версии SDK</p>
          </div>
        </SectionCard>

        {/* ── Стратегии синхронизации ── */}
        <SectionCard id="strategies" emoji="🔄" title="Стратегии синхронизации топиков">
          <div className="space-y-3">
            <Accordion title="🌟 Вариант 1: MQTT Bridge (рекомендуется)" defaultOpen>
              <p className="mb-3">
                Каждый ESP32 одновременно является брокером и клиентом чужих брокеров.
                При обнаружении нового узла через mDNS поднимается «мостовое» соединение.
                Сообщения ретранслируются с маркером, исключающим циклы.
              </p>
              <div className="space-y-2">
                <div className="flex items-start gap-2 text-emerald-300 text-sm"><IconCheck /><span>Полная децентрализация</span></div>
                <div className="flex items-start gap-2 text-emerald-300 text-sm"><IconCheck /><span>Работает при потере любого узла</span></div>
                <div className="flex items-start gap-2 text-emerald-300 text-sm"><IconCheck /><span>Простая реализация на PubSubClient</span></div>
                <div className="flex items-start gap-2 text-red-300 text-sm"><IconX /><span>N² соединений при большом числе узлов</span></div>
                <div className="flex items-start gap-2 text-red-300 text-sm"><IconX /><span>Нужна защита от петель (prefix/dedup)</span></div>
              </div>
              <div className="mt-3 p-3 bg-gray-800 rounded-lg text-xs font-mono text-gray-300">
                ESP32-A (broker) ←→ bridge ←→ ESP32-B (broker)<br />
                ESP32-B (broker) ←→ bridge ←→ ESP32-C (broker)<br />
                <span className="text-gray-500">// Все видят топики всех</span>
              </div>
            </Accordion>

            <Accordion title="⭐ Вариант 2: Master-Broker Election">
              <p className="mb-3">
                Один ESP32 становится «мастером» (выбор через UDP-голосование по весу MAC или
                приоритету). Остальные подключаются к нему как обычные MQTT-клиенты.
                При потере мастера — перевыборы.
              </p>
              <div className="space-y-2">
                <div className="flex items-start gap-2 text-emerald-300 text-sm"><IconCheck /><span>Нет петель — один брокер, все клиенты</span></div>
                <div className="flex items-start gap-2 text-emerald-300 text-sm"><IconCheck /><span>Простая топология</span></div>
                <div className="flex items-start gap-2 text-emerald-300 text-sm"><IconCheck /><span>Алгоритм Bully легко реализовать на UDP</span></div>
                <div className="flex items-start gap-2 text-red-300 text-sm"><IconX /><span>Единая точка отказа</span></div>
                <div className="flex items-start gap-2 text-red-300 text-sm"><IconX /><span>Время перевыборов = простой</span></div>
              </div>
            </Accordion>

            <Accordion title="📱 Вариант 3: ESP-NOW Mesh + один MQTT-шлюз">
              <p className="mb-3">
                Inspired by HomeSpan SpanPoint. ESP32 в сети общаются через ESP-NOW (fast, low-latency).
                Один узел — «шлюз» — транслирует в MQTT для внешних клиентов.
              </p>
              <div className="space-y-2">
                <div className="flex items-start gap-2 text-emerald-300 text-sm"><IconCheck /><span>Минимальная латентность (1–2 мс)</span></div>
                <div className="flex items-start gap-2 text-emerald-300 text-sm"><IconCheck /><span>Работает при нестабильном WiFi</span></div>
                <div className="flex items-start gap-2 text-emerald-300 text-sm"><IconCheck /><span>HomeSpan SpanPoint = готовая библиотека</span></div>
                <div className="flex items-start gap-2 text-red-300 text-sm"><IconX /><span>Ограничение 250 байт/пакет</span></div>
                <div className="flex items-start gap-2 text-red-300 text-sm"><IconX /><span>Нет нативных MQTT-топиков в ESP-NOW</span></div>
                <div className="flex items-start gap-2 text-red-300 text-sm"><IconX /><span>Нужна знание MAC всех узлов</span></div>
              </div>
            </Accordion>

            <Accordion title="🌐 Вариант 4: Hybrid (рекомендуется для роста)">
              <p className="mb-3">
                mDNS для discovery + MQTT Bridge между ближайшими узлами + ESP-NOW для
                критичных real-time данных. Роль узла кодируется в TXT-записи mDNS.
              </p>
              <div className="space-y-2">
                <div className="flex items-start gap-2 text-emerald-300 text-sm"><IconCheck /><span>Лучшее из всех подходов</span></div>
                <div className="flex items-start gap-2 text-emerald-300 text-sm"><IconCheck /><span>Отказоустойчивость + скорость</span></div>
                <div className="flex items-start gap-2 text-red-300 text-sm"><IconX /><span>Сложнее в реализации</span></div>
              </div>
            </Accordion>

            <Accordion title="🔁 Борьба с петлями в MQTT Bridge">
              <p className="mb-2 font-semibold text-white">3 способа предотвратить бесконечную ретрансляцию:</p>
              <div className="space-y-3 text-sm">
                <div className="p-3 bg-gray-800 rounded-lg">
                  <div className="text-blue-300 font-semibold mb-1">1. Topic Prefix</div>
                  <code className="text-gray-300">
                    Локальный топик: <span className="text-green-300">sensors/temp</span><br />
                    Ретранслируем как: <span className="text-yellow-300">_bridge/ESP32-AA/sensors/temp</span><br />
                    Фильтр: не ретранслировать топики начинающиеся с <span className="text-yellow-300">_bridge/</span>
                  </code>
                </div>
                <div className="p-3 bg-gray-800 rounded-lg">
                  <div className="text-blue-300 font-semibold mb-1">2. Message ID Deduplication</div>
                  <code className="text-gray-300">
                    Добавляем в payload JSON поле <span className="text-green-300">"mid":"UUID"</span><br />
                    Кэш последних N mid — если уже видели, не ретранслируем
                  </code>
                </div>
                <div className="p-3 bg-gray-800 rounded-lg">
                  <div className="text-blue-300 font-semibold mb-1">3. TTL Counter</div>
                  <code className="text-gray-300">
                    В payload: <span className="text-green-300">"ttl":3</span><br />
                    При ретрансляции уменьшаем. При ttl=0 — не ретранслируем.
                  </code>
                </div>
              </div>
            </Accordion>
          </div>
        </SectionCard>

        {/* ── HomeSpan ── */}
        <SectionCard id="homespan" emoji="🏠" title="Что взять из HomeSpan">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            {[
              {
                title: "SpanPoint (ESP-NOW)",
                badge: "green",
                badgeText: "Прямо использовать",
                link: "https://github.com/HomeSpan/HomeSpan/blob/master/docs/NOW.md",
                desc: "Готовая реализация point-to-point коммуникации через ESP-NOW. Можно использовать как слой транспорта между узлами вместо или вместе с MQTT.",
                items: ["Автоматическая пакетизация", "Двунаправленный обмен", "До 20 пиров", "Уже протестировано в продакшне"],
              },
              {
                title: "mDNS / HAP Discovery",
                badge: "blue",
                badgeText: "Концепцию позаимствовать",
                link: "https://github.com/HomeSpan/HomeSpan/blob/master/src/HomeSpan.cpp",
                desc: "HomeSpan анонсирует _hap._tcp через ESPmDNS с TXT-записями (device id, model, version). Скопируйте паттерн, заменив _hap._tcp на _mqtt._tcp.",
                items: ["TXT: id, version, role, topics", "Переобнаружение при реконнекте", "Hostname = MAC-based"],
              },
              {
                title: "WiFi Setup (AP Mode)",
                badge: "purple",
                badgeText: "Паттерн конфигурации",
                link: "https://github.com/HomeSpan/HomeSpan/blob/master/docs/UserGuide.md",
                desc: "HomeSpan поднимает AP для первоначальной настройки WiFi через веб-интерфейс. Полезно для ваших устройств — не хардкодить SSID/пароль.",
                items: ["AP + WebServer для конфига", "SPIFFS/NVS для хранения", "QR-код для быстрого входа"],
              },
              {
                title: "Status LED + Control Button",
                badge: "orange",
                badgeText: "UX паттерн",
                link: "https://github.com/HomeSpan/HomeSpan/blob/master/docs/HS_STATUS.md",
                desc: "Система индикации состояния через LED: мигание = поиск сети, двойное = ожидание, горит = подключено. Применимо к вашим брокер-узлам.",
                items: ["Визуальный статус без монитора", "Кнопка = factory reset / re-discovery", "Паттерны мигания по состояниям"],
              },
            ].map(card => (
              <div key={card.title} className="bg-gray-900 border border-gray-700 rounded-xl p-5">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-bold text-white">{card.title}</h3>
                  <Badge color={card.badge as any}>{card.badgeText}</Badge>
                </div>
                <p className="text-sm text-gray-400 mb-3">{card.desc}</p>
                <ul className="space-y-1">
                  {card.items.map(item => (
                    <li key={item} className="flex items-center gap-2 text-xs text-gray-300">
                      <span className="text-emerald-400"><IconCheck /></span>{item}
                    </li>
                  ))}
                </ul>
                <a href={card.link} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300 mt-3 transition-colors">
                  <IconGithub /> Исходник в HomeSpan <IconArrow />
                </a>
              </div>
            ))}
          </div>
          <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4 text-sm text-blue-200">
            <strong className="text-white">Что НЕ брать из HomeSpan:</strong> весь HAP (HomeKit Accessory Protocol) стек —
            он заточен под Apple HomeKit и несовместим с MQTT. Берите только утилитарные паттерны:
            ESP-NOW транспорт, mDNS анонс, конфигурационный AP, статус LED.
          </div>
        </SectionCard>

        {/* ── Рекомендация ── */}
        <SectionCard id="recommendation" emoji="🏆" title="Моя рекомендация">
          <div className="bg-gradient-to-br from-emerald-950/60 to-blue-950/60 border border-emerald-700/50 rounded-2xl p-6 mb-6">
            <h3 className="text-xl font-bold text-white mb-4">
              🎯 Оптимальный стек для небольшой нагрузки
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { layer: "Брокер", choice: "TinyMqtt", why: "Легковесный, Arduino-совместимый, брокер + клиент в одной либе" },
                { layer: "Discovery", choice: "mDNS + DNS-SD", why: "ESPmDNS встроен, нулевая конфигурация, TXT-метаданные" },
                { layer: "Синхронизация", choice: "MQTT Bridge", why: "Простая реализация на PubSubClient, полная децентрализация" },
                { layer: "Real-time", choice: "ESP-NOW (опц.)", why: "Для критичных данных — 1–2мс, без TCP-оверхеда" },
                { layer: "Конфиг", choice: "AP + WebServer", why: "Паттерн HomeSpan — без хардкода WiFi в прошивке" },
                { layer: "Мониторинг", choice: "SNMP (опц.)", why: "Добавить поверх для статистики — Arduino-SNMP" },
              ].map(({ layer, choice, why }) => (
                <div key={layer} className="flex gap-3 bg-gray-900/60 rounded-xl p-3">
                  <div className="shrink-0">
                    <div className="text-xs text-gray-500 mb-1">{layer}</div>
                    <div className="font-bold text-emerald-300">{choice}</div>
                  </div>
                  <div className="text-sm text-gray-400 border-l border-gray-700 pl-3">{why}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="font-bold text-white text-lg">📋 Пошаговый план реализации</h3>
            {[
              { step: "1", title: "Запуск брокера", desc: "Инициализируем TinyMqtt broker на порту 1883. Каждый ESP32 — полноценный брокер." },
              { step: "2", title: "mDNS анонс", desc: "MDNS.begin(hostname) + addService('mqtt','tcp',1883) + TXT-метаданные (роль, версия, список топиков)." },
              { step: "3", title: "Discovery loop", desc: "При старте и каждые 30 сек сканируем _mqtt._tcp. Список найденных брокеров → в peer list." },
              { step: "4", title: "Bridge setup", desc: "Для каждого нового peer — создаём PubSubClient-соединение. Подписываемся на нужные топики с фильтром петель." },
              { step: "5", title: "Reconnect logic", desc: "Таймер: при потере bridge — переобнаружение через mDNS, реконнект. При полной потере — остаёмся локально." },
              { step: "6", title: "OTA + Config AP", desc: "Паттерн HomeSpan: кнопка удержана 5 сек → AP mode для смены конфига. OTA для обновления прошивки." },
            ].map(({ step, title, desc }) => (
              <div key={step} className="flex gap-4 bg-gray-900 border border-gray-700 rounded-xl p-4">
                <div className="shrink-0 w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-sm font-bold text-white">
                  {step}
                </div>
                <div>
                  <div className="font-semibold text-white mb-1">{title}</div>
                  <div className="text-sm text-gray-400">{desc}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4">
            <div className="flex gap-3">
              <span className="text-yellow-400 shrink-0 mt-0.5"><IconWarn /></span>
              <div className="text-sm text-yellow-200 space-y-1">
                <div><strong className="text-white">Если брокеров ≥ 5:</strong> переходите на топологию «звезда с выбором мастера» или
                выделите один RPi/ESP32 с Mosquitto как центральный брокер.</div>
                <div><strong className="text-white">Если нужна надёжность:</strong> добавьте Persistent Sessions (QoS 1) и Will Messages — узел при потере связи публикует статус «offline».</div>
              </div>
            </div>
          </div>
        </SectionCard>

        {/* ── Код ── */}
        <SectionCard id="code" emoji="💻" title="Примеры кода">
          {/* Code tab bar */}
          <div className="flex flex-wrap gap-1.5 mb-4 bg-gray-900 p-1.5 rounded-xl border border-gray-700">
            {codeTabs.map(t => (
              <button
                key={t.id}
                onClick={() => setCodeTab(t.id)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  codeTab === t.id
                    ? "bg-emerald-700 text-white shadow"
                    : "text-gray-400 hover:text-white hover:bg-gray-800"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          {codeTab === "mdns-announce" && <CodeBlock code={CODE_MDNS_ANNOUNCE} />}
          {codeTab === "mdns-discover" && <CodeBlock code={CODE_MDNS_DISCOVER} />}
          {codeTab === "election" && <CodeBlock code={CODE_ELECTION} />}
          {codeTab === "bridge" && <CodeBlock code={CODE_BRIDGE} />}
          {codeTab === "full" && <CodeBlock code={CODE_FULL_SKETCH} />}

          <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3">
            {[
              { title: "TinyMqtt", url: "https://github.com/hsaturn/TinyMqtt", desc: "Брокер + клиент" },
              { title: "EmbeddedMqttBroker", url: "https://github.com/alexCajas/EmbeddedMqttBroker", desc: "FreeRTOS event-driven" },
              { title: "HomeSpan SpanPoint", url: "https://github.com/HomeSpan/HomeSpan/blob/master/docs/NOW.md", desc: "ESP-NOW transport" },
            ].map(({ title, url, desc }) => (
              <a key={title} href={url} target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-3 bg-gray-900 border border-gray-700 hover:border-gray-500 rounded-xl p-3 transition-colors group">
                <span className="text-gray-400 group-hover:text-white transition-colors"><IconGithub /></span>
                <div>
                  <div className="text-sm font-semibold text-white">{title}</div>
                  <div className="text-xs text-gray-500">{desc}</div>
                </div>
              </a>
            ))}
          </div>
        </SectionCard>

        {/* ── Диаграмма ── */}
        <SectionCard id="diagram" emoji="🗺️" title="Архитектурная схема">
          <NetworkDiagram />
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-gray-900 border border-gray-700 rounded-xl p-4">
              <h4 className="font-bold text-white mb-3">📡 Поток данных</h4>
              <div className="space-y-2 text-sm text-gray-300">
                {[
                  ["Сенсор → ESP32-A", "Публикация в локальный broker :1883"],
                  ["ESP32-A broker", "Ретрансляция bridge-клиентам"],
                  ["MQTT Bridge", "Пересылка на ESP32-B, C broker"],
                  ["ESP32-B, C", "Локальная публикация для своих клиентов"],
                  ["mDNS multicast", "Обнаружение новых узлов сети"],
                ].map(([from, to]) => (
                  <div key={from} className="flex items-start gap-2">
                    <span className="text-emerald-400 mt-0.5 shrink-0">→</span>
                    <span><strong className="text-white">{from}:</strong> {to}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-gray-900 border border-gray-700 rounded-xl p-4">
              <h4 className="font-bold text-white mb-3">⚡ Сравнение латентности</h4>
              {[
                { proto: "ESP-NOW", ms: "1–2 мс", pct: 5, color: "bg-emerald-500" },
                { proto: "MQTT (LAN)", ms: "5–20 мс", pct: 20, color: "bg-blue-500" },
                { proto: "MQTT Bridge", ms: "10–50 мс", pct: 40, color: "bg-yellow-500" },
                { proto: "HTTP REST", ms: "50–200 мс", pct: 80, color: "bg-orange-500" },
                { proto: "CoAP UDP", ms: "5–30 мс", pct: 25, color: "bg-cyan-500" },
              ].map(({ proto, ms, pct, color }) => (
                <div key={proto} className="mb-2">
                  <div className="flex justify-between text-xs text-gray-400 mb-1">
                    <span>{proto}</span><span>{ms}</span>
                  </div>
                  <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
                    <div className={`h-full ${color} rounded-full`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </SectionCard>

        {/* Footer */}
        <footer className="border-t border-gray-800 pt-8 mt-4 text-center text-sm text-gray-500">
          <p>ESP32 Self-Organizing MQTT Network Guide • Данные актуальны на 2024–2026</p>
          <p className="mt-1">
            Протоколы: mDNS · DNS-SD · ESP-NOW · MQTT · CoAP | Брокеры: TinyMqtt · EmbeddedMqttBroker · Mongoose
          </p>
        </footer>
      </div>
    </div>
  );
}
