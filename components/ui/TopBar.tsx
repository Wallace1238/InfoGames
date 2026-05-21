import React from 'react';
import { StyleSheet, TouchableOpacity, View, Platform } from 'react-native';
import { Image } from 'expo-image';
import { Link } from 'expo-router';
import { ThemedText } from './themed-text';

export function TopBar() {
  return (
    <View style={styles.container}>
      {/* Botão de Idioma / Tradução */}
      <TouchableOpacity 
        style={styles.iconButton} 
        onPress={() => alert('Funcionalidade de Idioma em breve!')}
      >
        <ThemedText style={styles.flagIcon}>🇧🇷</ThemedText>
      </TouchableOpacity>

      {/* Título Central Opcional ou Logo Pequena */}
      <View style={styles.centerSpace} />

      {/* Botão de Perfil / Login */}
      <Link href="../modal" asChild>
        <TouchableOpacity style={styles.profileButton}>
          <Image 
            source={{ uri: 'https://unavatar.io/github/daalbuquerque' }} // Exemplo de avatar
            style={styles.avatar}
          />
        </TouchableOpacity>
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    // Garante que o topo não fique colado na barra de status do celular
    paddingTop: Platform.OS === 'ios' ? 60 : 45, 
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100, // Garante que fique na frente de tudo
  },
  iconButton: {
    backgroundColor: 'rgba(36, 0, 70, 0.8)',
    width: 45,
    height: 45,
    borderRadius: 22.5,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#3c096c',
  },
  flagIcon: {
    fontSize: 20,
  },
  centerSpace: {
    flex: 1,
  },
  profileButton: {
    borderWidth: 2,
    borderColor: '#e0aaff',
    borderRadius: 25,
    backgroundColor: '#240046',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },
});