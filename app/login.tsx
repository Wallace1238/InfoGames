// app/login.tsx
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import '@/lib/firebase';
import {
  GoogleAuthProvider,
  getAuth,
  signInWithCredential,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';

const auth = getAuth();

import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';

WebBrowser.maybeCompleteAuthSession();

export default function LoginScreen() {
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const [request, response, promptAsync] = Google.useAuthRequest({
    androidClientId: 'SEU_ANDROID_CLIENT_ID.apps.googleusercontent.com',
    iosClientId: 'SEU_IOS_CLIENT_ID.apps.googleusercontent.com',
    webClientId: 'SEU_WEB_CLIENT_ID.apps.googleusercontent.com',
  });

  React.useEffect(() => {
    if (response?.type === 'success') {
      const { id_token } = response.params;
      const credential = GoogleAuthProvider.credential(id_token);
      setLoading(true);
      signInWithCredential(auth, credential)
        .then(() => router.replace('/'))
        .catch(err => Alert.alert('Erro Google', err.message))
        .finally(() => setLoading(false));
    }
  }, [response]);

  async function handleLogin() {
    if (!email.trim() || !senha) {
      Alert.alert('Campos obrigatórios', 'Preencha e-mail e senha.');
      return;
    }
    setLoading(true);
    try {
      const { user } = await signInWithEmailAndPassword(auth, email.trim(), senha);

      // 🔒 Bloqueia login se e-mail não foi verificado
      if (!user.emailVerified) {
        await signOut(auth);
        Alert.alert(
          '📧 E-mail não verificado',
          'Por favor, confirme seu e-mail antes de entrar. Verifique sua caixa de entrada.'
        );
        return;
      }

      router.replace('/');
    } catch (err: any) {
      const msg =
        err.code === 'auth/user-not-found'    ? 'Usuário não encontrado.' :
        err.code === 'auth/wrong-password'    ? 'Senha incorreta.' :
        err.code === 'auth/invalid-email'     ? 'E-mail inválido.' :
        err.code === 'auth/too-many-requests' ? 'Muitas tentativas. Aguarde.' :
        err.message;
      Alert.alert('Erro ao entrar', msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={s.safe}>
      <KeyboardAvoidingView style={s.kav} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>

        <View style={s.header}>
          <Text style={s.logo}>🎮</Text>
          <Text style={s.title}>InfoGames</Text>
          <Text style={s.subtitle}>Entre na sua conta</Text>
        </View>

        <View style={s.card}>

          <Text style={s.label}>E-mail</Text>
          <View style={s.inputWrap}>
            <Text style={s.inputIcon}>✉️</Text>
            <TextInput
              style={s.input}
              placeholder="seu@email.com"
              placeholderTextColor="#5a3080"
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={setEmail}
            />
          </View>

          <Text style={s.label}>Senha</Text>
          <View style={s.inputWrap}>
            <Text style={s.inputIcon}>🔒</Text>
            <TextInput
              style={s.input}
              placeholder="••••••••"
              placeholderTextColor="#5a3080"
              secureTextEntry={!showPass}
              value={senha}
              onChangeText={setSenha}
            />
            <TouchableOpacity onPress={() => setShowPass(v => !v)}>
              <Text style={s.eyeBtn}>{showPass ? '🙈' : '👁️'}</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={[s.btn, loading && s.btnDisabled]}
            onPress={handleLogin}
            disabled={loading}
            activeOpacity={0.8}
          >
            {loading
              ? <ActivityIndicator color="#fff" />
              : <Text style={s.btnText}>Entrar</Text>
            }
          </TouchableOpacity>

          <View style={s.divider}>
            <View style={s.dividerLine} />
            <Text style={s.dividerText}>ou</Text>
            <View style={s.dividerLine} />
          </View>

          <TouchableOpacity
            style={[s.googleBtn, (!request || loading) && s.btnDisabled]}
            onPress={() => promptAsync()}
            disabled={!request || loading}
            activeOpacity={0.8}
          >
            <Text style={s.googleIcon}>G</Text>
            <Text style={s.googleText}>Entrar com Google</Text>
          </TouchableOpacity>

        </View>

        <View style={s.footer}>
          <Text style={s.footerText}>Não tem conta? </Text>
          <TouchableOpacity onPress={() => router.push('/cadastro')}>
            <Text style={s.footerLink}>Cadastre-se</Text>
          </TouchableOpacity>
        </View>

      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#120024' },
  kav: { flex: 1, justifyContent: 'center', paddingHorizontal: 24 },

  header: { alignItems: 'center', marginBottom: 32 },
  logo: { fontSize: 48, marginBottom: 8 },
  title: { color: '#e0aaff', fontSize: 28, fontWeight: '900', letterSpacing: 1 },
  subtitle: { color: '#9d4edd', fontSize: 14, marginTop: 4 },

  card: {
    backgroundColor: '#1e0040', borderRadius: 20, padding: 24,
    borderWidth: 1, borderColor: '#3c096c',
    ...Platform.select({
      ios: { shadowColor: '#9d4edd', shadowOpacity: 0.4, shadowRadius: 20, shadowOffset: { width: 0, height: 8 } },
      android: { elevation: 10 },
    }),
  },

  label: { color: '#c77dff', fontSize: 12, fontWeight: '700', marginBottom: 6, marginTop: 12 },
  inputWrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#120024', borderRadius: 12, borderWidth: 1, borderColor: '#3c096c', paddingHorizontal: 12 },
  inputIcon: { fontSize: 16, marginRight: 8 },
  input: { flex: 1, color: '#e0aaff', fontSize: 15, paddingVertical: 13 },
  eyeBtn: { fontSize: 18, paddingLeft: 8 },

  btn: { backgroundColor: '#7b2cbf', borderRadius: 14, paddingVertical: 15, alignItems: 'center', marginTop: 20, borderWidth: 1, borderColor: '#c77dff' },
  btnDisabled: { opacity: 0.5 },
  btnText: { color: '#fff', fontSize: 16, fontWeight: '800' },

  divider: { flexDirection: 'row', alignItems: 'center', marginVertical: 18, gap: 10 },
  dividerLine: { flex: 1, height: 1, backgroundColor: '#3c096c' },
  dividerText: { color: '#5a3080', fontSize: 13 },

  googleBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff', borderRadius: 14, paddingVertical: 13, gap: 10 },
  googleIcon: { color: '#4285F4', fontSize: 20, fontWeight: '900' },
  googleText: { color: '#1a1a1a', fontSize: 15, fontWeight: '700' },

  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 28 },
  footerText: { color: '#9d4edd', fontSize: 14 },
  footerLink: { color: '#c77dff', fontSize: 14, fontWeight: '800' },
});