// app/cadastro.tsx
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import '@/lib/firebase';
import { createUserWithEmailAndPassword, getAuth, signOut, updateProfile } from 'firebase/auth';

// ── Validação de senha forte ──────────────────────────────────────────────────
function senhaForte(s: string): string | null {
  if (s.length < 8)             return 'Mínimo 8 caracteres.';
  if (!/[A-Z]/.test(s))         return 'Precisa de ao menos 1 letra maiúscula.';
  if (!/[a-z]/.test(s))         return 'Precisa de ao menos 1 letra minúscula.';
  if (!/[0-9]/.test(s))         return 'Precisa de ao menos 1 número.';
  if (!/[^A-Za-z0-9]/.test(s))  return 'Precisa de ao menos 1 símbolo especial (!@#$...).';
  return null;
}

function calcForca(s: string): { nivel: number; label: string; cor: string } {
  let pts = 0;
  if (s.length >= 8)            pts++;
  if (/[A-Z]/.test(s))          pts++;
  if (/[a-z]/.test(s))          pts++;
  if (/[0-9]/.test(s))          pts++;
  if (/[^A-Za-z0-9]/.test(s))   pts++;
  if (pts <= 2) return { nivel: pts, label: 'Fraca',  cor: '#ff6b6b' };
  if (pts <= 3) return { nivel: pts, label: 'Média',  cor: '#f4d03f' };
  if (pts <= 4) return { nivel: pts, label: 'Boa',    cor: '#00b4d8' };
  return          { nivel: pts, label: 'Forte', cor: '#00f5d4' };
}

function ReqItem({ ok, label }: { ok: boolean; label: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 3 }}>
      <Text style={{ color: ok ? '#00f5d4' : '#5a3080', fontSize: 11 }}>{ok ? '✓' : '○'}</Text>
      <Text style={{ color: ok ? '#00f5d4' : '#5a3080', fontSize: 11 }}>{label}</Text>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────

export default function CadastroScreen() {
  const router = useRouter();
  const auth   = getAuth();

  const [nome,     setNome]     = useState('');
  const [email,    setEmail]    = useState('');
  const [senha,    setSenha]    = useState('');
  const [confirma, setConfirma] = useState('');
  const [loading,  setLoading]  = useState(false);
  const [showPass,  setShowPass]  = useState(false);
  const [showPass2, setShowPass2] = useState(false);

  const [modalVisible, setModalVisible] = useState(false);
  const [modalMsg, setModalMsg] = useState({
    titulo: '', texto: '', tipo: 'erro' as 'erro' | 'sucesso',
  });

  const forca = calcForca(senha);

  function showModal(titulo: string, texto: string, tipo: 'erro' | 'sucesso' = 'erro') {
    setModalMsg({ titulo, texto, tipo });
    setModalVisible(true);
  }

  function validate(): string | null {
    if (!nome.trim())                return 'Informe seu nome.';
    if (nome.trim().length < 2)      return 'Nome muito curto.';
    if (!email.trim())               return 'Informe seu e-mail.';
    if (!/\S+@\S+\.\S+/.test(email)) return 'E-mail inválido.';
    const erroSenha = senhaForte(senha);
    if (erroSenha)                   return erroSenha;
    if (senha !== confirma)          return 'As senhas não coincidem.';
    return null;
  }

  async function handleCadastro() {
    const erro = validate();
    if (erro) { showModal('Atenção', erro); return; }

    setLoading(true);
    try {
      const { user } = await createUserWithEmailAndPassword(auth, email.trim(), senha);
      await updateProfile(user, { displayName: nome.trim() });
      await signOut(auth);
      router.replace('/login');
    } catch (err: any) {
      const msg =
        err.code === 'auth/email-already-in-use' ? 'Este e-mail já está em uso.' :
        err.code === 'auth/invalid-email'         ? 'E-mail inválido.' :
        err.code === 'auth/weak-password'         ? 'Senha muito fraca.' :
        err.message;
      showModal('Erro ao cadastrar', msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={s.safe}>
      <KeyboardAvoidingView style={s.kav} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">

          {/* Cabeçalho */}
          <View style={s.header}>
            <TouchableOpacity onPress={() => router.back()} style={s.backBtn}>
              <Text style={s.backText}>← Voltar</Text>
            </TouchableOpacity>
            <Text style={s.logo}>🎮</Text>
            <Text style={s.title}>Criar Conta</Text>
            <Text style={s.subtitle}>Junte-se à comunidade InfoGames</Text>
          </View>

          <View style={s.card}>

            {/* Nome */}
            <Text style={s.label}>Nome</Text>
            <View style={s.inputWrap}>
              <Text style={s.inputIcon}>👤</Text>
              <TextInput style={s.input} placeholder="Seu nome" placeholderTextColor="#5a3080"
                autoCapitalize="words" value={nome} onChangeText={setNome} />
            </View>

            {/* E-mail */}
            <Text style={s.label}>E-mail</Text>
            <View style={s.inputWrap}>
              <Text style={s.inputIcon}>✉️</Text>
              <TextInput style={s.input} placeholder="seu@email.com" placeholderTextColor="#5a3080"
                keyboardType="email-address" autoCapitalize="none" value={email} onChangeText={setEmail} />
            </View>

            {/* Senha */}
            <Text style={s.label}>Senha</Text>
            <View style={s.inputWrap}>
              <Text style={s.inputIcon}>🔒</Text>
              <TextInput style={s.input} placeholder="Mínimo 8 caracteres" placeholderTextColor="#5a3080"
                secureTextEntry={!showPass} value={senha} onChangeText={setSenha} />
              <TouchableOpacity onPress={() => setShowPass(v => !v)}>
                <Text style={s.eyeBtn}>{showPass ? '🙈' : '👁️'}</Text>
              </TouchableOpacity>
            </View>

            {/* Requisitos */}
            {senha.length > 0 && (
              <View style={s.reqBox}>
                <ReqItem ok={senha.length >= 8}           label="Mínimo 8 caracteres" />
                <ReqItem ok={/[A-Z]/.test(senha)}         label="1 letra maiúscula" />
                <ReqItem ok={/[a-z]/.test(senha)}         label="1 letra minúscula" />
                <ReqItem ok={/[0-9]/.test(senha)}         label="1 número" />
                <ReqItem ok={/[^A-Za-z0-9]/.test(senha)}  label="1 símbolo especial (!@#$...)" />
              </View>
            )}

            {/* Barra de força */}
            {senha.length > 0 && (
              <View style={s.strengthRow}>
                {[1,2,3,4,5].map(i => (
                  <View key={i} style={[s.strengthBar, i <= forca.nivel && { backgroundColor: forca.cor }]} />
                ))}
                <Text style={[s.strengthLabel, { color: forca.cor }]}>{forca.label}</Text>
              </View>
            )}

            {/* Confirmar senha */}
            <Text style={s.label}>Confirmar senha</Text>
            <View style={[s.inputWrap, confirma.length > 0 && { borderColor: confirma === senha ? '#00f5d4' : '#ff6b6b' }]}>
              <Text style={s.inputIcon}>🔐</Text>
              <TextInput style={s.input} placeholder="Repita a senha" placeholderTextColor="#5a3080"
                secureTextEntry={!showPass2} value={confirma} onChangeText={setConfirma} />
              <TouchableOpacity onPress={() => setShowPass2(v => !v)}>
                <Text style={s.eyeBtn}>{showPass2 ? '🙈' : '👁️'}</Text>
              </TouchableOpacity>
            </View>
            {confirma.length > 0 && confirma !== senha && (
              <Text style={s.matchError}>As senhas não coincidem.</Text>
            )}

            <TouchableOpacity style={[s.btn, loading && s.btnDisabled]} onPress={handleCadastro}
              disabled={loading} activeOpacity={0.8}>
              {loading ? <ActivityIndicator color="#fff" /> : <Text style={s.btnText}>Criar Conta</Text>}
            </TouchableOpacity>

          </View>

          <View style={s.footer}>
            <Text style={s.footerText}>Já tem conta? </Text>
            <TouchableOpacity onPress={() => router.replace('/login')}>
              <Text style={s.footerLink}>Entrar</Text>
            </TouchableOpacity>
          </View>

        </ScrollView>
      </KeyboardAvoidingView>

      {/* Modal customizado */}
      <Modal transparent animationType="fade" visible={modalVisible}>
        <View style={s.modalOverlay}>
          <View style={s.modalBox}>
            <Text style={s.modalIcon}>
              {modalMsg.tipo === 'sucesso' ? '✅' : '⚠️'}
            </Text>
            <Text style={s.modalTitulo}>{modalMsg.titulo}</Text>
            <Text style={s.modalTexto}>{modalMsg.texto}</Text>
            <TouchableOpacity style={s.modalBtn} onPress={() => setModalVisible(false)}>
              <Text style={s.modalBtnText}>OK</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

    </SafeAreaView>
  );
}

// ── Estilos ───────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  safe:   { flex: 1, backgroundColor: '#120024' },
  kav:    { flex: 1 },
  scroll: { paddingHorizontal: 24, paddingVertical: 20 },

  header:   { alignItems: 'center', marginBottom: 28 },
  backBtn:  { alignSelf: 'flex-start', marginBottom: 16 },
  backText: { color: '#c77dff', fontSize: 14, fontWeight: '700' },
  logo:     { fontSize: 44, marginBottom: 8 },
  title:    { color: '#e0aaff', fontSize: 26, fontWeight: '900', letterSpacing: 1 },
  subtitle: { color: '#9d4edd', fontSize: 13, marginTop: 4 },

  card: {
    backgroundColor: '#1e0040', borderRadius: 20, padding: 24,
    borderWidth: 1, borderColor: '#3c096c',
    ...Platform.select({
      ios:     { shadowColor: '#9d4edd', shadowOpacity: 0.4, shadowRadius: 20, shadowOffset: { width: 0, height: 8 } },
      android: { elevation: 10 },
    }),
  },

  label:     { color: '#c77dff', fontSize: 12, fontWeight: '700', marginBottom: 6, marginTop: 14 },
  inputWrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#120024', borderRadius: 12, borderWidth: 1, borderColor: '#3c096c', paddingHorizontal: 12 },
  inputIcon: { fontSize: 16, marginRight: 8 },
  input:     { flex: 1, color: '#e0aaff', fontSize: 15, paddingVertical: 13 },
  eyeBtn:    { fontSize: 18, paddingLeft: 8 },

  reqBox:       { backgroundColor: '#120024', borderRadius: 10, padding: 10, marginTop: 8, borderWidth: 1, borderColor: '#3c096c' },
  strengthRow:  { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 8 },
  strengthBar:  { flex: 1, height: 4, borderRadius: 2, backgroundColor: '#3c096c' },
  strengthLabel:{ fontSize: 10, marginLeft: 4, fontWeight: '700' },

  matchError: { color: '#ff6b6b', fontSize: 11, marginTop: 4, marginLeft: 4 },

  btn:         { backgroundColor: '#7b2cbf', borderRadius: 14, paddingVertical: 15, alignItems: 'center', marginTop: 22, borderWidth: 1, borderColor: '#c77dff' },
  btnDisabled: { opacity: 0.5 },
  btnText:     { color: '#fff', fontSize: 16, fontWeight: '800' },

  footer:     { flexDirection: 'row', justifyContent: 'center', marginTop: 28 },
  footerText: { color: '#9d4edd', fontSize: 14 },
  footerLink: { color: '#c77dff', fontSize: 14, fontWeight: '800' },

  modalOverlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'center', alignItems: 'center', paddingHorizontal: 32,
  },
  modalBox: {
    backgroundColor: '#1e0040', borderRadius: 20, padding: 28,
    alignItems: 'center', borderWidth: 1, borderColor: '#3c096c', width: '100%',
    ...Platform.select({
      ios:     { shadowColor: '#9d4edd', shadowOpacity: 0.5, shadowRadius: 20 },
      android: { elevation: 12 },
    }),
  },
  modalIcon:    { fontSize: 40, marginBottom: 12 },
  modalTitulo:  { color: '#e0aaff', fontSize: 18, fontWeight: '900', marginBottom: 8, textAlign: 'center' },
  modalTexto:   { color: '#9d4edd', fontSize: 14, textAlign: 'center', lineHeight: 20, marginBottom: 20 },
  modalBtn:     { backgroundColor: '#7b2cbf', borderRadius: 12, paddingVertical: 12, paddingHorizontal: 32, borderWidth: 1, borderColor: '#c77dff' },
  modalBtnText: { color: '#fff', fontSize: 15, fontWeight: '800' },
});