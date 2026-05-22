// app/game/favoritos.tsx
import { db } from '@/lib/firebase';
import { auth } from '@/lib/firebase';
import {
  Favorito,
  listarFavoritos,
  removerFavorito,
  salvarFavorito,
} from '@/lib/favoritos-service';
import { useRouter } from 'expo-router';
import {
  addDoc,
  collection,
} from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function FavoritosScreen() {
  const router = useRouter();
  const user = auth.currentUser;

  const [favoritos, setFavoritos] = useState<Favorito[]>([]);
  const [loading, setLoading] = useState(true);
  const [salvando, setSalvando] = useState(false);

  // Campos do formulário
  const [nome, setNome] = useState('');
  const [genero, setGenero] = useState('');
  const [nota, setNota] = useState('');

  useEffect(() => {
    carregarFavoritos();
  }, []);

  async function carregarFavoritos() {
    if (!user) return;
    setLoading(true);
    try {
      const lista = await listarFavoritos(user.uid);
      setFavoritos(lista);
    } catch (e) {
      Alert.alert('Erro', 'Não foi possível carregar os favoritos.');
    } finally {
      setLoading(false);
    }
  }

  async function handleSalvar() {
    if (!user) { Alert.alert('Atenção', 'Faça login para salvar.'); return; }
    if (!nome.trim()) { Alert.alert('Atenção', 'Informe o nome do jogo.'); return; }

    setSalvando(true);
    try {
      await salvarFavorito({
        userId: user.uid,
        gameId: Date.now(),
        name: nome.trim(),
        cover: null,
        genre: genero.trim() || 'Não informado',
        rating: parseFloat(nota) || 0,
      });
      setNome('');
      setGenero('');
      setNota('');
      await carregarFavoritos();
      Alert.alert('✅ Sucesso', 'Jogo salvo nos favoritos!');
    } catch (e) {
      Alert.alert('Erro', 'Não foi possível salvar.');
    } finally {
      setSalvando(false);
    }
  }

  async function handleRemover(id: string) {
    try {
      await removerFavorito(id);
      setFavoritos(prev => prev.filter(f => f.id !== id));
    } catch (e) {
      Alert.alert('Erro', 'Não foi possível remover.');
    }
  }

  return (
    <SafeAreaView style={s.safe}>
      {/* Cabeçalho */}
      <View style={s.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={s.back}>← Voltar</Text>
        </TouchableOpacity>
        <Text style={s.title}>⭐ Meus Favoritos</Text>
      </View>

      {/* Formulário — CREATE */}
      <View style={s.card}>
        <Text style={s.cardTitle}>Adicionar Jogo</Text>

        <TextInput
          style={s.input}
          placeholder="Nome do jogo *"
          placeholderTextColor="#5a3080"
          value={nome}
          onChangeText={setNome}
        />
        <TextInput
          style={s.input}
          placeholder="Gênero (ex: RPG, FPS...)"
          placeholderTextColor="#5a3080"
          value={genero}
          onChangeText={setGenero}
        />
        <TextInput
          style={s.input}
          placeholder="Nota (0 a 10)"
          placeholderTextColor="#5a3080"
          keyboardType="numeric"
          value={nota}
          onChangeText={setNota}
        />

        <TouchableOpacity
          style={[s.btn, salvando && s.btnDisabled]}
          onPress={handleSalvar}
          disabled={salvando}
        >
          {salvando
            ? <ActivityIndicator color="#fff" />
            : <Text style={s.btnText}>Salvar no Firestore</Text>
          }
        </TouchableOpacity>
      </View>

      {/* Lista — READ */}
      <Text style={s.sectionTitle}>
        {favoritos.length} jogo(s) salvo(s)
      </Text>

      {loading ? (
        <ActivityIndicator color="#c77dff" size="large" style={{ marginTop: 32 }} />
      ) : (
        <FlatList
          data={favoritos}
          keyExtractor={item => item.id!}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 32 }}
          ListEmptyComponent={
            <Text style={s.empty}>Nenhum favorito ainda. Adicione um jogo! 🎮</Text>
          }
          renderItem={({ item }) => (
            <View style={s.item}>
              <View style={{ flex: 1 }}>
                <Text style={s.itemName}>{item.name}</Text>
                <Text style={s.itemMeta}>🎮 {item.genre}  ⭐ {item.rating}/10</Text>
              </View>
              <TouchableOpacity onPress={() => handleRemover(item.id!)} style={s.removeBtn}>
                <Text style={s.removeText}>🗑️</Text>
              </TouchableOpacity>
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe:    { flex: 1, backgroundColor: '#120024' },
  header:  { flexDirection: 'row', alignItems: 'center', gap: 16, padding: 16 },
  back:    { color: '#c77dff', fontSize: 14, fontWeight: '700' },
  title:   { color: '#e0aaff', fontSize: 20, fontWeight: '900' },

  card: {
    backgroundColor: '#1e0040', borderRadius: 16, margin: 16,
    padding: 16, borderWidth: 1, borderColor: '#3c096c',
  },
  cardTitle: { color: '#c77dff', fontSize: 14, fontWeight: '800', marginBottom: 12 },

  input: {
    backgroundColor: '#120024', borderRadius: 10, borderWidth: 1,
    borderColor: '#3c096c', color: '#e0aaff', paddingHorizontal: 12,
    paddingVertical: 11, fontSize: 14, marginBottom: 10,
  },

  btn:         { backgroundColor: '#7b2cbf', borderRadius: 12, paddingVertical: 13, alignItems: 'center', borderWidth: 1, borderColor: '#c77dff' },
  btnDisabled: { opacity: 0.5 },
  btnText:     { color: '#fff', fontSize: 15, fontWeight: '800' },

  sectionTitle: { color: '#9d4edd', fontSize: 13, fontWeight: '700', paddingHorizontal: 16, marginBottom: 8 },
  empty:        { color: '#5a3080', textAlign: 'center', marginTop: 32, fontSize: 14 },

  item: {
    backgroundColor: '#1e0040', borderRadius: 12, padding: 14,
    marginBottom: 10, borderWidth: 1, borderColor: '#3c096c',
    flexDirection: 'row', alignItems: 'center',
  },
  itemName: { color: '#e0aaff', fontSize: 15, fontWeight: '800' },
  itemMeta: { color: '#9d4edd', fontSize: 12, marginTop: 4 },
  removeBtn: { padding: 8 },
  removeText: { fontSize: 20 },
});