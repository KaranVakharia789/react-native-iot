import React, { useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

export default function App() {
  const [ip, setIp] = useState('192.168.x.y');
  const [command, setCommand] = useState('');
  const [status, setStatus] = useState('Ready');
  const [loading, setLoading] = useState(false);

  async function handleSend() {
    const cleanIp = ip.trim();
    const state = command.trim().toLowerCase();

    if (!cleanIp) {
      setStatus('ESP32 IP address');
      return;
    }

    if (state !== 'on' && state !== 'off') {
      setStatus('only type"on" or "off"');
      return;
    }

    try {
      setLoading(true);
      setStatus(`Sending ${state}...`);

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);

      const res = await fetch(`http://${cleanIp}/led?state=${state}`, {
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      const reply = await res.text();
      if (!res.ok) {
        setStatus(`Error (${res.status}): ${reply}`);
      } else {
        setStatus(`Success: ${reply}`);
        setCommand('');
      }
    } catch (err) {
      setStatus(`Request failed: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.heading}>ESP32 Wi-Fi LED (Expo Go)</Text>
      <Text style={styles.status}>Status: {status}</Text>

      <Text style={styles.label}>ESP32 IP Address</Text>
      <TextInput
        style={styles.input}
        placeholder="e.g. 192.168.x.y"
        placeholderTextColor="#888"
        value={ip}
        onChangeText={setIp}
        keyboardType="numeric"
        autoCapitalize="none"
        autoCorrect={false}
      />

      <Text style={styles.label}>Command (on / off)</Text>
      <TextInput
        style={styles.input}
        placeholder="Type on or off"
        placeholderTextColor="#888"
        value={command}
        onChangeText={setCommand}
        autoCapitalize="none"
        autoCorrect={false}
      />

      <TouchableOpacity
        style={[styles.sendBtn, loading && styles.disabledBtn]}
        onPress={handleSend}
        disabled={loading}
      >
        <Text style={styles.btnText}>{loading ? 'Sending...' : 'Send'}</Text>
      </TouchableOpacity>

      <View style={styles.hintBox}>
        <Text style={styles.hintText}>• Phone aur ESP32 on same Wi-Fi/hotspot</Text>
        <Text style={styles.hintText}>• "on" type and Send → LED ON, "off" → LED OFF</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
    backgroundColor: '#ffffff',
  },
  heading: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 8,
    color: '#111827',
  },
  status: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 18,
    color: '#374151',
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 6,
    color: '#1f2937',
  },
  input: {
    borderWidth: 1,
    borderColor: '#9ca3af',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: '#111827',
    marginBottom: 14,
  },
  sendBtn: {
    backgroundColor: '#2563eb',
    paddingVertical: 14,
    borderRadius: 8,
    marginBottom: 20,
  },
  disabledBtn: {
    opacity: 0.6,
  },
  btnText: {
    color: '#ffffff',
    textAlign: 'center',
    fontWeight: '700',
    fontSize: 15,
  },
  hintBox: {
    padding: 12,
    backgroundColor: '#f3f4f6',
    borderRadius: 8,
  },
  hintText: {
    fontSize: 13,
    color: '#4b5563',
    marginBottom: 4,
  },
});