import React, {useState} from 'react';
import { useRouter } from 'expo-router';
import { View, Text, TouchableOpacity, TextInput, ScrollView, SafeAreaView, Alert, ActivityIndicator} from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { FontAwesome } from '@expo/vector-icons'
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
} from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '../../firebaseConfig';

const HEALTH_OPTIONS = [
  { id: 'diabetes', label: 'Diabetes Melitus', icon: 'bloodtype', color: '#7c4d00' },
  { id: 'gerd', label: 'Maag & Asam Lambung (GERD)', icon: 'shield', color: '#096444' },
  { id: 'hypertension', label: 'Hipertensi', icon: 'favorite', color: '#006a61' },
  { id: 'cholesterol', label: 'Kolesterol', icon: 'monitor-heart', color: '#6f7a72' },
  { id: 'gluten', label: 'Alergi Gluten', icon: 'grain', color: '#b45309' },
  { id: 'nut', label: 'Alergi Kacang', icon: 'warning', color: '#ba1a1a' },
  { id: 'low_salt', label: 'Diet Rendah Garam', icon: 'water-drop', color: '#096444' },
] as const;

export default function index() {

  const router = useRouter();

  //  Switching Tabs
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isRemembered, setIsRemembered] = useState(false);
  const [selectedConditions, setSelectedConditions] = useState<string[]>(['gerd']);
  const [loading, setLoading] = useState(false);

  const toggleCondition = (id: string) => {
    setSelectedConditions((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const getFirebaseErrorMessage = (errorCode: string) => {
    switch (errorCode) {
      case 'auth/invalid-email':
        return 'Format alamat email tidak valid.';
      case 'auth/user-not-found':
      case 'auth/wrong-password':
      case 'auth/invalid-credential':
        return 'Email atau kata sandi salah. Silakan periksa kembali.';
      case 'auth/email-already-in-use':
        return 'Email ini sudah terdaftar. Silakan masuk menggunakan akun tersebut.';
      case 'auth/weak-password':
        return 'Kata sandi terlalu lemah. Gunakan minimal 6 karakter.';
      case 'auth/too-many-requests':
        return 'Terlalu banyak percobaan gagal. Coba lagi beberapa saat nanti.';
      default:
        return 'Terjadi kesalahan autentikasi. Pastikan koneksi internet aktif.';
    }
  };
  
  const handleAuthSubmit = async () => {
    const trimmedEmail = email.trim();

    if (!trimmedEmail || !password || (authMode === 'register' && !fullName.trim())) {
      return Alert.alert('Peringatan', 'Silakan lengkapi semua bidang yang wajib diisi.');
    }

    if (authMode === 'register' && password.length < 8) {
      return Alert.alert('Peringatan', 'Kata sandi minimal harus 8 karakter.');
    }

    setLoading(true);
    try {
      if (authMode === 'login') {
        await signInWithEmailAndPassword(auth, trimmedEmail, password);
        router.replace('/PagesWithNavbar/homepage');
      } else {
        const userCredential = await createUserWithEmailAndPassword(auth, trimmedEmail, password);
        await updateProfile(userCredential.user, {
          displayName: fullName.trim(),
        });

        // Simpan preferensi kesehatan ke Firestore (non-blocking jika Firestore belum diaktifkan)
        try {
          await setDoc(doc(db, 'users', userCredential.user.uid), {
            fullName: fullName.trim(),
            email: trimmedEmail,
            healthConditions: selectedConditions,
            createdAt: new Date().toISOString(),
          });
        } catch (dbError) {
          console.warn('Profil Firestore dilewati:', dbError);
        }

        Alert.alert('Berhasil', 'Akun NutriGuide berhasil dibuat!', [
          { text: 'Lanjutkan', onPress: () => router.replace('/PagesWithNavbar/homepage') },
        ]);
      }
    } catch (error: any) {
      Alert.alert('Autentikasi Gagal', getFirebaseErrorMessage(error.code));
    } finally {
      setLoading(false);
    }
  };

  return (

    <SafeAreaView className="flex-1 bg-background">
      <ScrollView 
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 40 }} 
        showsVerticalScrollIndicator={false}>
          
        <View className="px-4 pt-4">
          {/* <!-- Top Security / Medical Standard Badge --> */}
          <View className="flex-row items-center justify-between mb-space-md">
            <View className="flex-row items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-container-low border border-outline-variant/30 text-secondary">
              <MaterialIcons name="verified-user" size={15} className="text-secondary"/>
              <Text className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">
                Terakreditasi Medis & Aman
              </Text>
            </View>
            <View className="flex-row items-center gap-1 text-outline">
              <MaterialIcons name="language" size={18} className="text-outline"/>
              <Text className="font-label-md text-label-md">ID</Text>
            </View>
          </View>

          {/* <!-- Brand Header --> */}
          <View className="items-center mb-6">
            <View className="items-center justify-center w-14 h-14 rounded-2xl bg-[#2e7d5b] shadow-sm mb-2.5">
              <MaterialIcons name="eco" color="#ffffff" size={30} />
            </View>
            <Text className="text-2xl font-bold tracking-tight text-[#096444]">
              NutriGuide
            </Text>
            <Text className="text-sm text-center text-[#3f4943] mt-1 max-w-[280px] leading-5">
              Pantau nutrisi harian yang aman untuk kondisi tubuhmu
            </Text>
          </View>

          {/* <!-- Elevated Auth Module Card (Level 1 Surface) --> */}
          <View className="bg-surface-container-lowest border border-outline-variant/40 rounded-xl p-space-md shadow-[0_4px_20px_-2px_rgba(15,23,42,0.05)]">

            {/* <!-- Segmented Tab Navigation: Masuk vs Daftar Akun --> */}
            <View className="flex-row p-1 bg-surface-container-low rounded-lg mb-space-md">
              <TouchableOpacity
                onPress={() => setAuthMode('login')}
                className={`flex-1 py-2.5 rounded-lg ${
                  authMode === 'login' ? 'bg-white shadow-sm' : ''
                }`}
              >
                <Text
                  className={`text-center text-sm ${
                    authMode === 'login'
                      ? 'text-[#096444] font-bold'
                      : 'text-[#3f4943] font-medium'
                  }`}
                >
                  Masuk
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setAuthMode('register')}
                className={`flex-1 py-2.5 rounded-lg ${
                  authMode === 'register' ? 'bg-white shadow-sm' : ''
                }`}
              >
                <Text
                  className={`text-center text-sm ${
                    authMode === 'register'
                      ? 'text-[#096444] font-bold'
                      : 'text-[#3f4943] font-medium'
                  }`}
                >
                  Daftar Akun
                </Text>
              </TouchableOpacity>
            </View>


            {/* <!-- Auth Form --> */}
            <View className="gap-4">
              {/* <!-- Registration Only Field: Nama Lengkap --> */}
              {authMode === 'register' && (
                <View>
                  <Text className="text-xs font-semibold text-[#3f4943] mb-1.5">
                    Nama Lengkap
                  </Text>
                  <View className="flex-row items-center h-12 px-3 bg-white border border-[#bec9c1] rounded-xl">
                    <MaterialIcons name="person" size={20} color="#6f7a72" />
                    <TextInput
                      className="flex-1 ml-2.5 text-sm text-[#0b1c30]"
                      placeholder="Contoh: Budi Santoso"
                      placeholderTextColor="#6f7a72"
                      value={fullName}
                      onChangeText={setFullName}
                    />
                  </View>
                </View>
              )}

              {/* <!-- Email / No. Handphone --> */}
              <View className="space-y-1">
                <Text className="font-label-md text-label-md text-on-surface-variant">Email atau No. Handphone</Text>
                <View className="flex-row items-center">
                  <MaterialIcons name="alternate-email" size={20} className="material-symbols-outlined absolute left-3 text-outline z-10"/>
                  <TextInput className="w-full h-12 pl-10 pr-3 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-md text-on-surface" 
                  placeholder="nama@email.com atau 0812..." 
                  placeholderTextColor="#6f7a72" 
                  keyboardType='email-address'
									value={credential}
                  onChangeText={setCredential}/>
                </View>
              </View>

              {/* <!-- Kata Sandi --> */}
              <View className="space-y-1">
                <View className="flex-row items-center justify-between">
                  <Text className="font-label-md text-label-md text-on-surface-variant">Kata Sandi</Text>
                  {authMode === 'register' && (
                    <Text className="text-body-sm font-body-sm text-outline">Min. 8 karakter</Text>
                  )}
                </View>
                <View className="relative flex-row items-center">
                  <MaterialIcons name="lock" size={20} className="material-symbols-outlined absolute left-3 text-outline z-10"/>
                  <TextInput className="w-full h-12 pl-10 pr-11 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-md text-on-surface" 
                  placeholder="Masukkan kata sandi" 
                  placeholderTextColor="#6f7a72" 
                  secureTextEntry={!showPassword}
									value={password}
                  onChangeText={setPassword}/>
                  <TouchableOpacity className="absolute right-3 p-1 text-outline hover:text-on-surface focus:outline-none" onPress={() => setShowPassword(!showPassword)}>
                    <MaterialIcons name={showPassword ? "visibility-off" : "visibility"} size={20} className="material-symbols-outlined"/>
                  </TouchableOpacity>
                </View>
              </View>

              {/* <!-- Personal Health Profile Quick Selector (Contextual to Sign Up, expandable on Login) --> */}
              {authMode === 'register' && (
                <View className="pt-1 mt-3 border-t border-outline-variant/20">
                  <View className="flex-row items-center justify-between mb-2">
                    <Text className="font-headline-sm text-[15px] leading-5 text-on-surface">Pilih Fokus Kondisi Kesehatan</Text>
                    <Text className="font-label-sm text-label-sm text-secondary bg-secondary-container/30 px-2 py-0.5 rounded-full">Bisa multiselect</Text>
                  </View>
                  <Text className="font-body-sm text-body-sm text-on-surface-variant mb-3 leading-snug">
                    Sistem kami akan memfilter peringatan natrium, indeks glikemik, dan alergen sesuai profil ini.
                  </Text>
                  <View className="flex-row flex-wrap gap-2">
                    {/* <!-- Diabetes Melitus --> */}
                    <TouchableOpacity className="flex-row items-center gap-1.5 px-3 py-1.5 rounded-full border border-outline-variant bg-surface" 
                    onPress={() => {}}>
                      <MaterialIcons name="bloodtype" size={14} color="#7c4d00"/>
                      <Text className="font-label-sm text-label-sm text-on-surface-variant">Diabetes Melitus</Text>
                    </TouchableOpacity>

                    {/* <!-- Maag & Asam Lambung (GERD) --> */}
                    <TouchableOpacity className="flex-row items-center gap-1.5 px-3 py-1.5 rounded-full border border-primary-container bg-primary-fixed/30" 
                    onPress={() => {}}>
                      <MaterialIcons name="shield" size={14} color="#096444"/>
                      <Text className="font-label-sm text-label-sm text-on-primary-fixed-variant font-semibold">Maag & Asam Lambung (GERD)</Text>
                    </TouchableOpacity>

                    {/* <!-- Hipertensi --> */}
                    <TouchableOpacity className="flex-row items-center gap-1.5 px-3 py-1.5 rounded-full border border-outline-variant bg-surface" 
                    onPress={() => {}}>
                      <MaterialIcons name="favorite" size={14} color="#006a61"/>
                      <Text className="font-label-sm text-label-sm text-on-surface-variant">Hipertensi</Text>
                    </TouchableOpacity>

                    {/* <!-- Kolesterol --> */}
                    <TouchableOpacity className="flex-row items-center gap-1.5 px-3 py-1.5 rounded-full border border-outline-variant bg-surface" 
                    onPress={() => {}}>
                      <MaterialIcons name="monitor-heart" size={14} color="#6f7a72"/>
                      <Text className="font-label-sm text-label-sm text-on-surface-variant">Kolesterol</Text>
                    </TouchableOpacity>

                    {/* <!-- Alergi Gluten --> */}
                    <TouchableOpacity className="flex-row items-center gap-1.5 px-3 py-1.5 rounded-full border border-outline-variant bg-surface" 
                    onPress={() => {}}>
                      <MaterialIcons name="grain" size={14} color="#ffb95f"/>
                      <Text className="font-label-sm text-label-sm text-on-surface-variant">Alergi Gluten</Text>
                    </TouchableOpacity>

                    {/* <!-- Alergi Kacang --> */}
                    <TouchableOpacity className="flex-row items-center gap-1.5 px-3 py-1.5 rounded-full border border-outline-variant bg-surface" 
                    onPress={() => {}}>
                      <MaterialIcons name="warning" size={14} color="#ba1a1a"/>
                      <Text className="font-label-sm text-label-sm text-on-surface-variant">Alergi Kacang</Text>
                    </TouchableOpacity>

                    {/* <!-- Diet Rendah Garam --> */}
                    <TouchableOpacity className="flex-row items-center gap-1.5 px-3 py-1.5 rounded-full border border-outline-variant bg-surface" 
                    onPress={() => {}}>
                      <MaterialIcons name="water-drop" size={14} color="#096444"/>
                      <Text className="font-label-sm text-label-sm text-on-surface-variant">Diet Rendah Garam</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}

              {/* <!-- Remember Me Checkbox & Forgot Password Link --> */}
              {authMode === 'login' && (
                <View className="flex-row items-center justify-between pt-2"> 
                  <TouchableOpacity className="flex-row items-center gap-2" 
                  onPress={() => setIsRemembered(!IsRemembered)}>
                    <MaterialIcons name={IsRemembered ? "check-box" : "check-box-outline-blank"} size={20} color={IsRemembered ? "#096444" : "#6f7a72"}/>
                    <Text className="font-body-sm text-body-sm text-on-surface-variant">Ingat Saya</Text>
                  </TouchableOpacity>
                  <TouchableOpacity>
                    <Text className="font-body-sm text-body-sm text-primary font-medium">Lupa Kata Sandi?</Text>
                  </TouchableOpacity>
                </View>
              )}

              {/* <!-- Primary Call to Action Button --> */}
              <TouchableOpacity className="w-full h-12 bg-[#2e7d5b] rounded-lg shadow-sm flex-row items-center justify-center gap-2 mt-2"
              onPress={handleAuthSubmit}>
                <Text className="font-headline-sm text-headline-sm text-white font-semibold">
                  {authMode === 'login' ? 'Masuk ke NutriGuide' : 'Daftar Sekarang & Personalisasi'}
                  </Text>
                <MaterialIcons name="arrow-forward" size={20} color='#ffffff'/>
              </TouchableOpacity>
            </View>

            {/* <!-- Social Authentication Divider --> */}
            <View className="relative my-6 text-center">
              <View className="absolute inset-0 flex items-center">
                <View className="w-full border-t border-outline-variant/30"></View>
              </View>
              <View className="relative flex justify-center items-center text-xs">
                <Text className="bg-surface-container-lowest px-3 font-body-sm text-body-sm text-outline">atau masuk dengan</Text>
              </View>
            </View>

            {/* <!-- Quick Social Buttons --> */}
            <View className="flex-row gap-3">

              {/* <!-- Google Button --> */}
              <TouchableOpacity className="flex-1 h-11 flex-row items-center justify-center gap-2 bg-surface-container-low border border-outline-variant/30 rounded-lg"
              onPress={()=>{}}>
                <FontAwesome name="google" size={24} color="#DB4437"/>
                <Text className="font-medium text-body-sm text-on-surface">Google</Text>
              </TouchableOpacity>

              {/* <!-- Apple Button --> */}
              <TouchableOpacity className="flex-1 h-11 flex-row items-center justify-center gap-2 bg-surface-container-low border border-outline-variant/30 rounded-lg"
              onPress={()=>{}}>
                <FontAwesome name="apple" size={20} color="#000000"/>
                <Text className="font-medium text-body-sm text-on-surface">Apple</Text>
              </TouchableOpacity>

            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>

    
  );
}

