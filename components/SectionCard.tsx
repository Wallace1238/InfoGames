import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { ThemedText } from '@/components/ui/themed-text';
import { ThemedView } from '@/components/ui/themed-view';

// Tipagem para as Seções
export type Section = {
  id: string;
  title: string;
  content?: string;
  games?: string[];
};

interface SectionCardProps {
  section: Section;
  isOpen: boolean;
  onToggle: (id: string) => void;
}

export const SectionCard = ({ section, isOpen, onToggle }: SectionCardProps) => {
  const { id, title, content, games } = section;

  return (
    <TouchableOpacity activeOpacity={0.7} onPress={() => onToggle(id)}>
      <ThemedView style={[styles.card, isOpen && styles.cardActive]}>
        
        {/* HEADER CARD */}
        <View style={styles.cardHeader}>
          <ThemedText style={[styles.cardTitle, isOpen && styles.cardTitleActive]}>
            {title}
          </ThemedText>
          <ThemedText style={styles.arrow}>
            {isOpen ? "▼" : "▶"}
          </ThemedText>
        </View>

        {/* BODY CARD */}
        {isOpen && (
          <View style={styles.cardBody}>
            {content && (
              <ThemedText style={styles.cardText}>{content}</ThemedText>
            )}

            {games?.map((game, index) => (
              <View key={index} style={styles.gameCard}>
                <ThemedText style={styles.gameText}>{game}</ThemedText>
              </View>
            ))}
          </View>
        )}
      </ThemedView>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    paddingHorizontal: 20,
    backgroundColor: "#1e1e1e",
    padding: 16,
    borderRadius: 15,
    marginBottom: 12,
    borderLeftWidth: 5,
    borderLeftColor: "#5a189a",
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  cardActive: {
    borderLeftColor: "#c77dff",
    backgroundColor: "#2d2d2d",
    elevation: 6,
    shadowColor: "#c77dff",
    shadowOpacity: 0.4,
    shadowRadius: 6,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },
  cardTitle: {
    fontSize: 18,
    color: "#ffffff",
    fontWeight: "bold"
  },
  cardTitleActive: {
    color: "#c77dff"
  },
  arrow: {
    fontSize: 18,
    color: "#c77dff"
  },
  cardBody: {
    marginTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#333",
    paddingTop: 10,
 },
  cardText: {
    lineHeight: 22,
    color: "#cccccc",
    fontSize: 15,
    marginBottom: 10,
    alignItems: "center",
    justifyContent: "center",
    textAlign: "center",
  },
  gameCard: {
    backgroundColor: "#3c096c",
    padding: 12,
    borderRadius: 10,
    marginTop: 8,
    borderWidth: 1,
    borderColor: "#5a189a"
  },
  gameText: {
    color: "#ffffff",
    fontSize: 15,
    fontWeight: "600"
  },
});