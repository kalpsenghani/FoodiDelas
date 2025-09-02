import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const OfferDetailScreen = ({ route }) => {
  const { offer } = route.params || {};
  
  // Convert the serialized date back to Date object if it exists
  const offerWithDate = offer ? {
    ...offer,
    expiresAt: offer.expiresAt ? new Date(offer.expiresAt) : null
  } : null;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Offer Details</Text>
      <Text style={styles.subtitle}>{offer?.title || 'No offer selected'}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    paddingHorizontal: 20,
  },
});

export default OfferDetailScreen;

