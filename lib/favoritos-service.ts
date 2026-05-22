// lib/favoritos-service.ts
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  where,
} from 'firebase/firestore';
import { db } from './firebase';

export type Favorito = {
  id?: string;
  userId: string;
  gameId: number;
  name: string;
  cover: string | null;
  genre: string;
  rating: number;
};

// CREATE — salvar favorito
export async function salvarFavorito(favorito: Omit<Favorito, 'id'>) {
  const ref = await addDoc(collection(db, 'favoritos'), favorito);
  return ref.id;
}

// READ — listar favoritos do usuário
export async function listarFavoritos(userId: string): Promise<Favorito[]> {
  const q = query(collection(db, 'favoritos'), where('userId', '==', userId));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as Favorito));
}

// DELETE — remover favorito
export async function removerFavorito(id: string) {
  await deleteDoc(doc(db, 'favoritos', id));
}