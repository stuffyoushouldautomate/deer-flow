import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

export default function HomeScreen() {
  const router = useRouter();

  const conversationStarters = [
    "What's the current market value of a PSA 10 Charizard from Base Set?",
    "Analyze the price trends for Magic: The Gathering's Black Lotus over the past year",
    "Compare the investment potential of Pokemon vs. Yu-Gi-Oh! cards",
    "What are the most valuable cards in the latest MTG set?",
  ];

  return (
    <View style={styles.container}>
      <StatusBar style="auto" />
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.hero}>
          <Text style={styles.title}>Trade Pro</Text>
          <Text style={styles.subtitle}>Market Research</Text>
          <Text style={styles.description}>
            Your premium market research assistant for trading card games.
            Get comprehensive insights, price analysis, and market trends.
            You make the decisions—we provide the intelligence.
          </Text>
        </View>

        <View style={styles.startersContainer}>
          <Text style={styles.startersTitle}>Quick Start</Text>
          {conversationStarters.map((question, index) => (
            <TouchableOpacity
              key={index}
              style={styles.starterCard}
              onPress={() => router.push({
                pathname: '/chat',
                params: { initialQuery: question }
              })}
              activeOpacity={0.7}
            >
              <Text style={styles.starterText}>{question}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => router.push('/chat')}
          activeOpacity={0.8}
        >
          <Text style={styles.primaryButtonText}>Start Research</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  scrollContent: {
    padding: 20,
    paddingTop: 60,
  },
  hero: {
    alignItems: 'center',
    marginBottom: 40,
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 42,
    fontWeight: '300',
    fontFamily: 'serif',
    color: '#000000',
    marginBottom: 8,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 24,
    fontWeight: '300',
    color: '#666666',
    marginBottom: 16,
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
    color: '#666666',
    textAlign: 'center',
    maxWidth: 400,
  },
  startersContainer: {
    marginBottom: 32,
  },
  startersTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  starterCard: {
    backgroundColor: '#f8f8f8',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e8e8e8',
  },
  starterText: {
    fontSize: 15,
    lineHeight: 22,
    color: '#333333',
  },
  primaryButton: {
    backgroundColor: '#000000',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 32,
    alignItems: 'center',
    marginBottom: 40,
  },
  primaryButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
});

