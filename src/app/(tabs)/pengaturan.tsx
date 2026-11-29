import { useEffect, useState } from 'react';
import { useRouter } from 'expo-router';
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../../lib/supabase';

export default function PengaturanScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('Petugas Pengelola Sampah');

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user?.email) setEmail(data.user.email);
    });
  }, []);

  const keluar = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      Alert.alert('Gagal Keluar', error.message);
      return;
    }
    router.replace('/');
  };

  const handleLogout = () => {
    if (Platform.OS === 'web') {
      if (window.confirm('Apakah kamu yakin ingin keluar dari BinLog?')) {
        keluar();
      }
      return;
    }

    Alert.alert(
      'Keluar dari Aplikasi',
      'Apakah kamu yakin ingin keluar dari BinLog?',
      [
        { text: 'Batal', style: 'cancel' },
        { text: 'Keluar', style: 'destructive', onPress: keluar },
      ]
    );
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          <Ionicons name="person" size={36} color="#16834A" />
        </View>

        <Text style={styles.profileName}>Petugas BinLog</Text>
        <Text style={styles.profileEmail}>{email}</Text>
      </View>

      <Text style={styles.sectionTitle}>Informasi Aplikasi</Text>

      <View style={styles.infoCard}>
        <View style={styles.infoItem}>
          <Ionicons name="leaf-outline" size={22} color="#16834A" />
          <View style={styles.infoText}>
            <Text style={styles.infoLabel}>Nama Aplikasi</Text>
            <Text style={styles.infoValue}>BinLog</Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.infoItem}>
          <Ionicons name="document-text-outline" size={22} color="#16834A" />
          <View style={styles.infoText}>
            <Text style={styles.infoLabel}>Kepanjangan</Text>
            <Text style={styles.infoValue}>Pencatatan Iuran Sampah</Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.infoItem}>
          <Ionicons name="location-outline" size={22} color="#16834A" />
          <View style={styles.infoText}>
            <Text style={styles.infoLabel}>Wilayah Pengelolaan</Text>
            <Text style={styles.infoValue}>
              Desa Wonosegoro, Kecamatan Bandar
            </Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.infoItem}>
          <Ionicons name="code-slash-outline" size={22} color="#16834A" />
          <View style={styles.infoText}>
            <Text style={styles.infoLabel}>Versi Aplikasi</Text>
            <Text style={styles.infoValue}>1.0.0</Text>
          </View>
        </View>
      </View>

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Ionicons name="log-out-outline" size={21} color="#DC2626" />
        <Text style={styles.logoutText}>Keluar dari Aplikasi</Text>
      </TouchableOpacity>

      <Text style={styles.footer}>BinLog © 2026</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7F6',
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  profileCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginBottom: 28,
  },
  avatar: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: '#E5F5EC',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  profileName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  profileEmail: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 5,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 12,
  },
  infoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingHorizontal: 16,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    gap: 14,
  },
  infoText: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    color: '#94A3B8',
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#334155',
  },
  divider: {
    height: 1,
    backgroundColor: '#F1F5F9',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FEE2E2',
    padding: 15,
    borderRadius: 12,
    marginTop: 28,
    gap: 8,
  },
  logoutText: {
    color: '#DC2626',
    fontSize: 15,
    fontWeight: 'bold',
  },
  footer: {
    textAlign: 'center',
    color: '#94A3B8',
    fontSize: 12,
    marginTop: 28,
  },
});