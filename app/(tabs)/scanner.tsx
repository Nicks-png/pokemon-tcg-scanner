import { useRef, useState } from 'react';
import { ActivityIndicator, Alert, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRouter } from 'expo-router';
import * as ImageManipulator from 'expo-image-manipulator';

import { identifyCardFromBase64 } from '../../lib/claude-vision';
import { searchCardsByQuery } from '../../lib/pokemon-api';
import { Colors } from '../../constants/theme';

export default function ScannerScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanning, setScanning] = useState(false);
  const cameraRef = useRef<CameraView>(null);
  const router = useRouter();

  if (!permission) {
    return <View style={styles.center}><ActivityIndicator color={Colors.glow} /></View>;
  }

  if (!permission.granted) {
    return (
      <View style={styles.center}>
        <Text style={styles.emoji}>📷</Text>
        <Text style={styles.title}>Permissão de câmera necessária</Text>
        <Text style={styles.hint}>O scanner usa a câmera para identificar cartas Pokémon TCG via IA.</Text>
        <Pressable style={styles.permBtn} onPress={requestPermission}>
          <Text style={styles.permBtnText}>Permitir câmera</Text>
        </Pressable>
      </View>
    );
  }

  if (Platform.OS === 'web') {
    return (
      <View style={styles.center}>
        <Text style={styles.emoji}>📱</Text>
        <Text style={styles.title}>Scanner disponível no celular</Text>
        <Text style={styles.hint}>Use o Expo Go no seu celular para acessar o scanner de cartas por câmera.</Text>
      </View>
    );
  }

  const handleScan = async () => {
    if (!cameraRef.current || scanning) return;
    setScanning(true);
    try {
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.5, base64: false, skipProcessing: true });
      if (!photo?.uri) throw new Error('Falha ao capturar foto');

      // Redimensiona para max 800px — OCR.space tem limite de ~1MB no plano gratuito
      const resized = await ImageManipulator.manipulateAsync(
        photo.uri,
        [{ resize: { width: 800 } }],
        { compress: 0.7, format: ImageManipulator.SaveFormat.JPEG, base64: true }
      );
      if (!resized.base64) throw new Error('Falha ao processar imagem');

      const base64 = resized.base64;

      const identified = await identifyCardFromBase64(base64);
      if (!identified) {
        Alert.alert('Não identificado', 'Não foi possível identificar uma carta TCG. Tente com melhor iluminação.');
        return;
      }

      const query = `name:"${identified.name}*" number:${identified.collectorNumber.split('/')[0]}`;
      const { data } = await searchCardsByQuery(query);
      if (data.length > 0) {
        router.push(`/card/${data[0].id}`);
      } else {
        const { data: byName } = await searchCardsByQuery(`name:"${identified.name}"`);
        if (byName.length > 0) {
          router.push(`/card/${byName[0].id}`);
        } else {
          Alert.alert('Não encontrada', `Identificada como "${identified.name}" mas não encontrada na base.`);
        }
      }
    } catch (err) {
      Alert.alert('Erro', err instanceof Error ? err.message : 'Erro desconhecido');
    } finally {
      setScanning(false);
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <CameraView ref={cameraRef} style={{ flex: 1 }} facing="back">
        <View style={styles.overlay}>
          <View style={styles.viewfinder} />
          <Text style={styles.viewfinderHint}>Enquadre a frente da carta</Text>
        </View>
        <View style={styles.captureArea}>
          <Pressable onPress={handleScan} disabled={scanning} style={[styles.captureBtn, scanning && { opacity: 0.6 }]}>
            {scanning ? <ActivityIndicator color="#fff" /> : <Text style={{ fontSize: 32 }}>📷</Text>}
          </Pressable>
          <Text style={styles.captureHint}>{scanning ? 'Identificando com IA...' : 'Toque para escanear'}</Text>
        </View>
      </CameraView>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, backgroundColor: Colors.void, alignItems: 'center', justifyContent: 'center', padding: 32 },
  emoji: { fontSize: 52, marginBottom: 16 },
  title: { color: '#fff', fontSize: 18, fontWeight: '600', marginBottom: 8, textAlign: 'center' },
  hint: { color: Colors.textMuted, fontSize: 14, textAlign: 'center', marginBottom: 24 },
  permBtn: { backgroundColor: Colors.lumen, borderRadius: 12, paddingHorizontal: 24, paddingVertical: 12 },
  permBtnText: { color: '#fff', fontWeight: '600' },
  overlay: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  viewfinder: { width: 260, height: 365, borderWidth: 2, borderColor: Colors.glow, borderRadius: 16 },
  viewfinderHint: { color: Colors.glow, fontSize: 13, fontWeight: '500', marginTop: 16 },
  captureArea: { paddingBottom: 48, alignItems: 'center' },
  captureBtn: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: Colors.lumen, borderWidth: 4, borderColor: Colors.glow,
    alignItems: 'center', justifyContent: 'center',
  },
  captureHint: { color: Colors.textMuted, fontSize: 12, marginTop: 12 },
});
