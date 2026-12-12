// import React, { useState } from 'react';
// import {
//   SafeAreaView,
//   View,
//   Text,
//   TextInput,
//   TouchableOpacity,
//   StyleSheet,
// } from 'react-native';

// export default function App() {
//   const [ip, setIp] = useState('192.168.x.y');
//   const [command, setCommand] = useState('');
//   const [status, setStatus] = useState('Ready');
//   const [loading, setLoading] = useState(false);

//   async function handleSend() {
//     const cleanIp = ip.trim();
//     const state = command.trim().toLowerCase();

//     if (!cleanIp) {
//       setStatus('ESP32 IP address');
//       return;
//     }

//     if (state !== 'on' && state !== 'off') {
//       setStatus('only type"on" or "off"');
//       return;
//     }

//     try {
//       setLoading(true);
//       setStatus(`Sending ${state}...`);

//       const controller = new AbortController();
//       const timeoutId = setTimeout(() => controller.abort(), 5000);

//       const res = await fetch(`http://${cleanIp}/led?state=${state}`, {
//         signal: controller.signal,
//       });
//       clearTimeout(timeoutId);

//       const reply = await res.text();
//       if (!res.ok) {
//         setStatus(`Error (${res.status}): ${reply}`);
//       } else {
//         setStatus(`Success: ${reply}`);
//         setCommand('');
//       }
//     } catch (err) {
//       setStatus(`Request failed: ${err.message}`);
//     } finally {
//       setLoading(false);
//     }
//   }

//   return (
//     <SafeAreaView style={styles.container}>
//       <Text style={styles.heading}>ESP32 Wi-Fi LED (Expo Go)</Text>
//       <Text style={styles.status}>Status: {status}</Text>

//       <Text style={styles.label}>ESP32 IP Address</Text>
//       <TextInput
//         style={styles.input}
//         placeholder="e.g. 192.168.x.y"
//         placeholderTextColor="#888"
//         value={ip}
//         onChangeText={setIp}
//         keyboardType="numeric"
//         autoCapitalize="none"
//         autoCorrect={false}
//       />

//       <Text style={styles.label}>Command (on / off)</Text>
//       <TextInput
//         style={styles.input}
//         placeholder="Type on or off"
//         placeholderTextColor="#888"
//         value={command}
//         onChangeText={setCommand}
//         autoCapitalize="none"
//         autoCorrect={false}
//       />

//       <TouchableOpacity
//         style={[styles.sendBtn, loading && styles.disabledBtn]}
//         onPress={handleSend}
//         disabled={loading}
//       >
//         <Text style={styles.btnText}>{loading ? 'Sending...' : 'Send'}</Text>
//       </TouchableOpacity>

//       <View style={styles.hintBox}>
//         <Text style={styles.hintText}>• Phone aur ESP32 on same Wi-Fi/hotspot</Text>
//         <Text style={styles.hintText}>• "on" type and Send → LED ON, "off" → LED OFF</Text>
//       </View>
//     </SafeAreaView>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     justifyContent: 'center',
//     padding: 20,
//     backgroundColor: '#ffffff',
//   },
//   heading: {
//     fontSize: 22,
//     fontWeight: '700',
//     marginBottom: 8,
//     color: '#111827',
//   },
//   status: {
//     fontSize: 14,
//     fontWeight: '600',
//     marginBottom: 18,
//     color: '#374151',
//   },
//   label: {
//     fontSize: 13,
//     fontWeight: '600',
//     marginBottom: 6,
//     color: '#1f2937',
//   },
//   input: {
//     borderWidth: 1,
//     borderColor: '#9ca3af',
//     borderRadius: 8,
//     paddingHorizontal: 14,
//     paddingVertical: 12,
//     fontSize: 16,
//     color: '#111827',
//     marginBottom: 14,
//   },
//   sendBtn: {
//     backgroundColor: '#2563eb',
//     paddingVertical: 14,
//     borderRadius: 8,
//     marginBottom: 20,
//   },
//   disabledBtn: {
//     opacity: 0.6,
//   },
//   btnText: {
//     color: '#ffffff',
//     textAlign: 'center',
//     fontWeight: '700',
//     fontSize: 15,
//   },
//   hintBox: {
//     padding: 12,
//     backgroundColor: '#f3f4f6',
//     borderRadius: 8,
//   },
//   hintText: {
//     fontSize: 13,
//     color: '#4b5563',
//     marginBottom: 4,
//   },
// });

// bluetooth ble code for esp32
// import React, { useEffect, useRef, useState } from 'react';
// import {
//   SafeAreaView,
//   View,
//   Text,
//   TouchableOpacity,
//   StyleSheet,
//   PermissionsAndroid,
//   Platform,
//   ActivityIndicator,
// } from 'react-native';
// import { BleManager } from 'react-native-ble-plx';

// const TARGET_DEVICE_NAME = 'ESP32_BLE_Control';
// const SERVICE_UUID = '4fafc201-1fb5-459e-8fcc-c5c9c331914b';
// const CHARACTERISTIC_UUID = 'beb5483e-36e1-4688-b7f5-ea07361b26a8';

// // Base64 strings: "on" -> "b24=", "off" -> "b2Zm"
// const CMD_ON_BASE64 = 'b24=';
// const CMD_OFF_BASE64 = 'b2Zm';

// export default function App() {
//   const managerRef = useRef(null);
//   const deviceRef = useRef(null);

//   const [status, setStatus] = useState('Idle');
//   const [scanning, setScanning] = useState(false);
//   const [connected, setConnected] = useState(false);
//   const [sending, setSending] = useState(false);
//   const [lastCmd, setLastCmd] = useState('-');
//   const [errorMsg, setErrorMsg] = useState('');

//   useEffect(() => {
//     const manager = new BleManager();
//     managerRef.current = manager;

//     return () => {
//       manager.stopDeviceScan();
//       if (deviceRef.current?.id) {
//         manager.cancelDeviceConnection(deviceRef.current.id).catch(() => {});
//       }
//       manager.destroy();
//     };
//   }, []);

//   const requestBlePermissions = async () => {
//     if (Platform.OS !== 'android') return true;

//     setErrorMsg('');
//     if (Platform.Version >= 31) {
//       const granted = await PermissionsAndroid.requestMultiple([
//         PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
//         PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
//       ]);
//       const scanOk =
//         granted[PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN] ===
//         PermissionsAndroid.RESULTS.GRANTED;
//       const connectOk =
//         granted[PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT] ===
//         PermissionsAndroid.RESULTS.GRANTED;
//       if (!scanOk || !connectOk) {
//         setErrorMsg('Bluetooth Scan/Connect permission allow karo.');
//         return false;
//       }
//       return true;
//     } else {
//       const granted = await PermissionsAndroid.request(
//         PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
//       );
//       if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
//         setErrorMsg('Android 11 ya usse purane ke liye Location permission zaroori hai.');
//         return false;
//       }
//       return true;
//     }
//   };

//   const scanAndConnect = async () => {
//     const manager = managerRef.current;
//     if (!manager) return;

//     const ok = await requestBlePermissions();
//     if (!ok) return;

//     const btState = await manager.state();
//     if (btState !== 'PoweredOn') {
//       setErrorMsg('Phone ka Bluetooth ON karo.');
//       setStatus('Bluetooth OFF');
//       return;
//     }

//     setErrorMsg('');
//     setScanning(true);
//     setStatus(`Scanning for ${TARGET_DEVICE_NAME}...`);

//     manager.startDeviceScan(null, { allowDuplicates: false }, async (error, device) => {
//       if (error) {
//         setScanning(false);
//         setStatus('Scan Error');
//         setErrorMsg(error.message || 'BLE scan fail hua.');
//         return;
//       }

//       if (device && (device.name === TARGET_DEVICE_NAME || device.localName === TARGET_DEVICE_NAME)) {
//         manager.stopDeviceScan();
//         setScanning(false);
//         setStatus('Connecting...');

//         try {
//           const connectedDevice = await device.connect();
//           deviceRef.current = connectedDevice;

//           connectedDevice.onDisconnected(() => {
//             deviceRef.current = null;
//             setConnected(false);
//             setStatus('Disconnected');
//           });

//           await connectedDevice.discoverAllServicesAndCharacteristics();
//           setConnected(true);
//           setStatus(`Connected to ${TARGET_DEVICE_NAME}`);
//         } catch (connErr) {
//           setConnected(false);
//           setStatus('Connection Failed');
//           setErrorMsg(connErr?.message || 'ESP32 se connect nahi ho paya.');
//         }
//       }
//     });

//     // 12 seconds scan timeout
//     setTimeout(() => {
//       manager.stopDeviceScan();
//       setScanning((prev) => {
//         if (prev) {
//           setStatus('Device Not Found');
//           setErrorMsg(`${TARGET_DEVICE_NAME} nahi mila. ESP32 power/advertising check karo.`);
//         }
//         return false;
//       });
//     }, 12000);
//   };

//   const disconnectDevice = async () => {
//     const manager = managerRef.current;
//     const current = deviceRef.current;
//     if (manager && current?.id) {
//       try {
//         await manager.cancelDeviceConnection(current.id);
//       } catch (_) {}
//     }
//     deviceRef.current = null;
//     setConnected(false);
//     setStatus('Disconnected');
//   };

//   const sendCommand = async (cmdText, base64Value) => {
//     const current = deviceRef.current;
//     if (!current || !connected) {
//       setErrorMsg('Pehle ESP32_BLE_Control se connect karo.');
//       return;
//     }

//     setErrorMsg('');
//     setSending(true);
//     try {
//       await current.writeCharacteristicWithResponseForService(
//         SERVICE_UUID,
//         CHARACTERISTIC_UUID,
//         base64Value
//       );
//       setLastCmd(cmdText);
//       setStatus(`Sent "${cmdText}"`);
//     } catch (err) {
//       setErrorMsg(err?.message || `"${cmdText}" bhejne mein error aaya.`);
//     } finally {
//       setSending(false);
//     }
//   };

//   return (
//     <SafeAreaView style={styles.container}>
//       <Text style={styles.title}>ESP32 BLE Controller</Text>
//       <Text style={styles.subtitle}>Wi-Fi / IP Not Required</Text>

//       <View style={styles.card}>
//         <Text style={styles.label}>Status: <Text style={styles.value}>{status}</Text></Text>
//         <Text style={styles.label}>Last Command: <Text style={styles.value}>{lastCmd}</Text></Text>
//         {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}
//       </View>

//       {!connected ? (
//         <TouchableOpacity
//           style={[styles.btn, styles.scanBtn, scanning && styles.disabledBtn]}
//           onPress={scanAndConnect}
//           disabled={scanning}
//         >
//           {scanning ? (
//             <ActivityIndicator color="#fff" />
//           ) : (
//             <Text style={styles.btnText}>SCAN & CONNECT BLE</Text>
//           )}
//         </TouchableOpacity>
//       ) : (
//         <TouchableOpacity
//           style={[styles.btn, styles.disconnectBtn]}
//           onPress={disconnectDevice}
//         >
//           <Text style={styles.btnText}>DISCONNECT</Text>
//         </TouchableOpacity>
//       )}

//       <View style={styles.row}>
//         <TouchableOpacity
//           style={[styles.halfBtn, styles.onBtn, (!connected || sending) && styles.disabledBtn]}
//           onPress={() => sendCommand('on', CMD_ON_BASE64)}
//           disabled={!connected || sending}
//         >
//           <Text style={styles.btnText}>ON</Text>
//         </TouchableOpacity>

//         <TouchableOpacity
//           style={[styles.halfBtn, styles.offBtn, (!connected || sending) && styles.disabledBtn]}
//           onPress={() => sendCommand('off', CMD_OFF_BASE64)}
//           disabled={!connected || sending}
//         >
//           <Text style={styles.btnText}>OFF</Text>
//         </TouchableOpacity>
//       </View>
//     </SafeAreaView>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#111827',
//     padding: 20,
//     justifyContent: 'center',
//   },
//   title: {
//     fontSize: 24,
//     fontWeight: '700',
//     color: '#F9FAFB',
//     textAlign: 'center',
//   },
//   subtitle: {
//     fontSize: 13,
//     color: '#9CA3AF',
//     textAlign: 'center',
//     marginBottom: 24,
//   },
//   card: {
//     backgroundColor: '#1F2937',
//     borderRadius: 12,
//     padding: 16,
//     marginBottom: 20,
//   },
//   label: {
//     color: '#D1D5DB',
//     fontSize: 15,
//     marginBottom: 6,
//   },
//   value: {
//     color: '#34D399',
//     fontWeight: '600',
//   },
//   errorText: {
//     color: '#F87171',
//     fontSize: 13,
//     marginTop: 6,
//   },
//   btn: {
//     paddingVertical: 15,
//     borderRadius: 10,
//     alignItems: 'center',
//     marginBottom: 16,
//   },
//   scanBtn: {
//     backgroundColor: '#2563EB',
//   },
//   disconnectBtn: {
//     backgroundColor: '#4B5563',
//   },
//   row: {
//     flexDirection: 'row',
//     gap: 12,
//   },
//   halfBtn: {
//     flex: 1,
//     paddingVertical: 18,
//     borderRadius: 10,
//     alignItems: 'center',
//   },
//   onBtn: {
//     backgroundColor: '#16A34A',
//   },
//   offBtn: {
//     backgroundColor: '#DC2626',
//   },
//   disabledBtn: {
//     opacity: 0.5,
//   },
//   btnText: {
//     color: '#FFFFFF',
//     fontSize: 16,
//     fontWeight: '700',
//   },
// });
import React, { useEffect, useRef, useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  PermissionsAndroid,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { BleManager } from 'react-native-ble-plx';

const TARGET_DEVICE_NAME = 'ESP32_BLE_Control';
const SERVICE_UUID = '4fafc201-1fb5-459e-8fcc-c5c9c331914b';
const CHARACTERISTIC_UUID = 'beb5483e-36e1-4688-b7f5-ea07361b26a8';

// Base64: "on" -> "b24=", "off" -> "b2Zm"
const CMD_ON_BASE64 = 'b24=';
const CMD_OFF_BASE64 = 'b2Zm';

export default function App() {
  const [activeTab, setActiveTab] = useState('wifi'); // 'wifi' | 'ble'

  // --- Wi-Fi State ---
  const [espIp, setEspIp] = useState('192.168.1.100');
  const [wifiStatus, setWifiStatus] = useState('Ready (HTTP)');
  const [wifiLastCmd, setWifiLastCmd] = useState('-');
  const [wifiSending, setWifiSending] = useState(false);
  const [wifiError, setWifiError] = useState('');

  // --- BLE State ---
  const managerRef = useRef(null);
  const deviceRef = useRef(null);
  const scanTimeoutRef = useRef(null);

  const [bleStatus, setBleStatus] = useState('Idle');
  const [scanning, setScanning] = useState(false);
  const [connected, setConnected] = useState(false);
  const [bleSending, setBleSending] = useState(false);
  const [bleLastCmd, setBleLastCmd] = useState('-');
  const [bleError, setBleError] = useState('');

  useEffect(() => {
    const manager = new BleManager();
    managerRef.current = manager;

    return () => {
      if (scanTimeoutRef.current) clearTimeout(scanTimeoutRef.current);
      manager.stopDeviceScan();
      if (deviceRef.current?.id) {
        manager.cancelDeviceConnection(deviceRef.current.id).catch(() => {});
      }
      manager.destroy();
    };
  }, []);

  // ================= WI-FI HANDLERS =================
  const sendWifiCommand = async (cmd) => {
    const cleanIp = espIp.trim();
    if (!cleanIp) {
      setWifiError('ESP32 ka IP address enter karo.');
      return;
    }

    setWifiError('');
    setWifiSending(true);
    setWifiStatus(`Sending ${cmd.toUpperCase()}...`);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4000);

    try {
      const url = `http://${cleanIp}/${cmd}`;
      const res = await fetch(url, { method: 'GET', signal: controller.signal });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      setWifiLastCmd(cmd);
      setWifiStatus(`Sent "${cmd}" via Wi-Fi`);
    } catch (err) {
      setWifiStatus('Wi-Fi Failed');
      setWifiError(
        err?.name === 'AbortError'
          ? `Timeout: ${cleanIp} reach nahi ho raha. Same Wi-Fi check karo.`
          : err?.message || 'Wi-Fi request fail hui.'
      );
    } finally {
      clearTimeout(timer);
      setWifiSending(false);
    }
  };

  // ================= BLE HANDLERS =================
  const requestBlePermissions = async () => {
    if (Platform.OS !== 'android') return true;
    setBleError('');

    if (Platform.Version >= 31) {
      const granted = await PermissionsAndroid.requestMultiple([
        PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
        PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
      ]);
      const scanOk =
        granted[PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN] ===
        PermissionsAndroid.RESULTS.GRANTED;
      const connectOk =
        granted[PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT] ===
        PermissionsAndroid.RESULTS.GRANTED;

      if (!scanOk || !connectOk) {
        setBleError('Bluetooth Scan/Connect permission allow karo.');
        return false;
      }
      return true;
    } else {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
      );
      if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
        setBleError('Location permission allow karo.');
        return false;
      }
      return true;
    }
  };

  const scanAndConnectBle = async () => {
    const manager = managerRef.current;
    if (!manager) return;

    const ok = await requestBlePermissions();
    if (!ok) return;

    const btState = await manager.state();
    if (btState !== 'PoweredOn') {
      setBleStatus('Bluetooth OFF');
      setBleError('Phone ka Bluetooth ON karo.');
      return;
    }

    if (scanTimeoutRef.current) clearTimeout(scanTimeoutRef.current);
    setBleError('');
    setScanning(true);
    setBleStatus(`Scanning ${TARGET_DEVICE_NAME}...`);

    manager.startDeviceScan(null, { allowDuplicates: false }, async (error, device) => {
      if (error) {
        setScanning(false);
        setBleStatus('Scan Error');
        setBleError(error.message || 'BLE scan fail hua.');
        return;
      }

      if (
        device &&
        (device.name === TARGET_DEVICE_NAME || device.localName === TARGET_DEVICE_NAME)
      ) {
        if (scanTimeoutRef.current) clearTimeout(scanTimeoutRef.current);
        manager.stopDeviceScan();
        setScanning(false);
        setBleStatus('Connecting...');

        try {
          const connectedDevice = await device.connect();
          deviceRef.current = connectedDevice;

          connectedDevice.onDisconnected(() => {
            deviceRef.current = null;
            setConnected(false);
            setBleStatus('Disconnected');
          });

          await connectedDevice.discoverAllServicesAndCharacteristics();
          setConnected(true);
          setBleStatus(`Connected to ${TARGET_DEVICE_NAME}`);
        } catch (connErr) {
          setConnected(false);
          setBleStatus('Connection Failed');
          setBleError(connErr?.message || 'BLE connect nahi ho paya.');
        }
      }
    });

    scanTimeoutRef.current = setTimeout(() => {
      manager.stopDeviceScan();
      setScanning((prev) => {
        if (prev) {
          setBleStatus('Not Found');
          setBleError(`${TARGET_DEVICE_NAME} nahi mila.`);
        }
        return false;
      });
    }, 12000);
  };

  const disconnectBle = async () => {
    const manager = managerRef.current;
    const current = deviceRef.current;
    if (manager && current?.id) {
      try {
        await manager.cancelDeviceConnection(current.id);
      } catch (_) {}
    }
    deviceRef.current = null;
    setConnected(false);
    setBleStatus('Disconnected');
  };

  const sendBleCommand = async (cmd, base64Val) => {
    const current = deviceRef.current;
    if (!current || !connected) {
      setBleError('Pehle BLE se connect karo.');
      return;
    }

    setBleError('');
    setBleSending(true);
    try {
      await current.writeCharacteristicWithResponseForService(
        SERVICE_UUID,
        CHARACTERISTIC_UUID,
        base64Val
      );
      setBleLastCmd(cmd);
      setBleStatus(`Sent "${cmd}" via BLE`);
    } catch (err) {
      setBleError(err?.message || 'BLE command bhejne mein error aaya.');
    } finally {
      setBleSending(false);
    }
  };

  // ================= UI RENDER =================
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>ESP32 Dual Controller</Text>

      {/* Top 2 Tabs: Wi-Fi | BLE */}
      <View style={styles.tabBar}>
        <TouchableOpacity
          style={[styles.tabBtn, activeTab === 'wifi' && styles.activeTabBtn]}
          onPress={() => setActiveTab('wifi')}
        >
          <Text style={[styles.tabText, activeTab === 'wifi' && styles.activeTabText]}>
            1. Wi-Fi
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabBtn, activeTab === 'ble' && styles.activeTabBtn]}
          onPress={() => setActiveTab('ble')}
        >
          <Text style={[styles.tabText, activeTab === 'ble' && styles.activeTabText]}>
            2. BLE
          </Text>
        </TouchableOpacity>
      </View>

      {activeTab === 'wifi' ? (
        <View style={styles.panel}>
          <Text style={styles.inputLabel}>ESP32 IP Address</Text>
          <TextInput
            style={styles.input}
            value={espIp}
            onChangeText={setEspIp}
            placeholder="e.g. 192.168.1.100"
            placeholderTextColor="#6B7280"
            keyboardType="numeric"
            autoCapitalize="none"
          />

          <View style={styles.card}>
            <Text style={styles.label}>
              Status: <Text style={styles.value}>{wifiStatus}</Text>
            </Text>
            <Text style={styles.label}>
              Last Command: <Text style={styles.value}>{wifiLastCmd}</Text>
            </Text>
            {wifiError ? <Text style={styles.errorText}>{wifiError}</Text> : null}
          </View>

          <View style={styles.row}>
            <TouchableOpacity
              style={[styles.halfBtn, styles.onBtn, wifiSending && styles.disabledBtn]}
              onPress={() => sendWifiCommand('on')}
              disabled={wifiSending}
            >
              <Text style={styles.btnText}>ON</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.halfBtn, styles.offBtn, wifiSending && styles.disabledBtn]}
              onPress={() => sendWifiCommand('off')}
              disabled={wifiSending}
            >
              <Text style={styles.btnText}>OFF</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <View style={styles.panel}>
          <View style={styles.card}>
            <Text style={styles.label}>
              Status: <Text style={styles.value}>{bleStatus}</Text>
            </Text>
            <Text style={styles.label}>
              Last Command: <Text style={styles.value}>{bleLastCmd}</Text>
            </Text>
            {bleError ? <Text style={styles.errorText}>{bleError}</Text> : null}
          </View>

          {!connected ? (
            <TouchableOpacity
              style={[styles.btn, styles.scanBtn, scanning && styles.disabledBtn]}
              onPress={scanAndConnectBle}
              disabled={scanning}
            >
              {scanning ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.btnText}>SCAN & CONNECT BLE</Text>
              )}
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={[styles.btn, styles.disconnectBtn]}
              onPress={disconnectBle}
            >
              <Text style={styles.btnText}>DISCONNECT BLE</Text>
            </TouchableOpacity>
          )}

          <View style={styles.row}>
            <TouchableOpacity
              style={[
                styles.halfBtn,
                styles.onBtn,
                (!connected || bleSending) && styles.disabledBtn,
              ]}
              onPress={() => sendBleCommand('on', CMD_ON_BASE64)}
              disabled={!connected || bleSending}
            >
              <Text style={styles.btnText}>ON</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.halfBtn,
                styles.offBtn,
                (!connected || bleSending) && styles.disabledBtn,
              ]}
              onPress={() => sendBleCommand('off', CMD_OFF_BASE64)}
              disabled={!connected || bleSending}
            >
              <Text style={styles.btnText}>OFF</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111827',
    padding: 20,
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#F9FAFB',
    textAlign: 'center',
    marginBottom: 16,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#1F2937',
    borderRadius: 10,
    padding: 4,
    marginBottom: 20,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  activeTabBtn: {
    backgroundColor: '#2563EB',
  },
  tabText: {
    color: '#9CA3AF',
    fontWeight: '700',
    fontSize: 15,
  },
  activeTabText: {
    color: '#FFFFFF',
  },
  panel: {
    width: '100%',
  },
  inputLabel: {
    color: '#D1D5DB',
    fontSize: 14,
    marginBottom: 6,
    fontWeight: '600',
  },
  input: {
    backgroundColor: '#1F2937',
    color: '#F9FAFB',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#374151',
    marginBottom: 16,
  },
  card: {
    backgroundColor: '#1F2937',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  label: {
    color: '#D1D5DB',
    fontSize: 15,
    marginBottom: 6,
  },
  value: {
    color: '#34D399',
    fontWeight: '600',
  },
  errorText: {
    color: '#F87171',
    fontSize: 13,
    marginTop: 6,
  },
  btn: {
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 16,
  },
  scanBtn: {
    backgroundColor: '#2563EB',
  },
  disconnectBtn: {
    backgroundColor: '#4B5563',
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  halfBtn: {
    flex: 1,
    paddingVertical: 18,
    borderRadius: 10,
    alignItems: 'center',
  },
  onBtn: {
    backgroundColor: '#16A34A',
  },
  offBtn: {
    backgroundColor: '#DC2626',
  },
  disabledBtn: {
    opacity: 0.5,
  },
  btnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});