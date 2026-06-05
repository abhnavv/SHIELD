#include <ESPmDNS.h>
#include <HTTPClient.h>
#include <MPU6050.h>
#include <WiFi.h>
#include <Wire.h>

// ---------------- CONFIG ----------------
const char *ssid = "Abhii";
const char *password = "123456789";

// Hostname + fallback
const char *serverHostname = "Abhii";
const char *fallbackIP = "10.239.19.192";
const int serverPort = 8000;

String serverUrl = "";

// Sensors
const int MOISTURE_PIN = 34;
MPU6050 mpu;

// LED
const int LED_PIN = 2;

// ----------------------------------------

struct SensorData {
  float vibration;
  float tilt;
  float moisture;
};

// ---------------- SETUP ----------------
void setup() {
  Serial.begin(115200);
  pinMode(LED_PIN, OUTPUT);

  Serial.println("ESP32 Landslide Node Starting...");

  // WiFi connect
  WiFi.begin(ssid, password);
  Serial.print("Connecting");

  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }

  Serial.println("\n✅ WiFi Connected!");
  Serial.println(WiFi.localIP());

  digitalWrite(LED_PIN, HIGH);

  // MPU init
  Wire.begin();
  mpu.initialize();

  if (mpu.testConnection()) {
    Serial.println("✅ MPU6050 Connected");

    // Automatic Calibration
    Serial.println("⚖️ Calibrating sensor... Please keep ESP32 steady.");
    mpu.setXAccelOffset(0);
    mpu.setYAccelOffset(0);
    mpu.setZAccelOffset(0);
    mpu.setXGyroOffset(0);
    mpu.setYGyroOffset(0);
    mpu.setZGyroOffset(0);

    mpu.CalibrateAccel(6);
    mpu.CalibrateGyro(6);
    Serial.println("✅ Calibration Complete!");
  } else {
    Serial.println("❌ MPU6050 NOT detected");
  }

  // Start mDNS
  if (MDNS.begin("esp32-node")) {
    Serial.println("mDNS started");
  }

  // Resolve server
  resolveServer();
}

// ---------------- RESOLVE ----------------
void resolveServer() {
  Serial.println("🔍 Trying hostname...");

  IPAddress ip = MDNS.queryHost(serverHostname);

  if (ip.toString() != "0.0.0.0") {
    Serial.print("✅ Hostname resolved: ");
    Serial.println(ip);

    serverUrl = "http://" + ip.toString() + ":" + String(serverPort) +
                "/predict_realtime";
  } else {
    Serial.println("❌ Hostname failed → using fallback IP");

    serverUrl = "http://" + String(fallbackIP) + ":" + String(serverPort) +
                "/predict_realtime";
  }

  Serial.println("🌐 Server URL: " + serverUrl);
}

// ---------------- SENSOR READ ----------------
SensorData readSensors() {
  SensorData data;

  int16_t ax, ay, az, gx, gy, gz;
  mpu.getMotion6(&ax, &ay, &az, &gx, &gy, &gz);

  data.vibration = abs(ax) / 16384.0;
  data.tilt = atan2(ax, az) * 180 / PI;

  int rawMoist = analogRead(MOISTURE_PIN);
  data.moisture = map(rawMoist, 3000, 1200, 0, 100);
  data.moisture = constrain(data.moisture, 0, 100);

  return data;
}

// ---------------- SEND DATA ----------------
void sendData(SensorData d) {
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("⚠️ WiFi Disconnected");
    return;
  }

  HTTPClient http;
  http.begin(serverUrl);
  http.addHeader("Content-Type", "application/json");

  String json = "{";
  json += "\"vibration\":" + String(d.vibration, 3) + ",";
  json += "\"tilt\":" + String(d.tilt, 2) + ",";
  json += "\"soil_moisture\":" + String(d.moisture, 1);
  json += "}";

  int code = http.POST(json);

  if (code > 0) {
    Serial.print("📡 Sent OK → ");
    Serial.println(http.getString());
  } else {
    Serial.print("❌ Send Failed → ");
    Serial.println(code);

    // 🔁 Retry resolving (maybe hostname works next time)
    resolveServer();
  }

  http.end();
}

// ---------------- LOOP ----------------
void loop() {
  SensorData d = readSensors();

  Serial.printf("Vib: %.3f g | Tilt: %.2f° | Moist: %.1f%%\n", d.vibration,
                d.tilt, d.moisture);

  sendData(d);

  delay(1000);
}