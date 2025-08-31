import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';

const { width } = Dimensions.get('window');

const SkeletonCard = () => (
  <View style={styles.card}>
    <View style={styles.imageContainer}>
      <View style={styles.imageSkeleton} />
      <View style={styles.badgeSkeleton} />
    </View>
    <View style={styles.content}>
      <View style={styles.titleSkeleton} />
      <View style={styles.subtitleSkeleton} />
      <View style={styles.descriptionSkeleton} />
      <View style={styles.footer}>
        <View style={styles.timerSkeleton} />
        <View style={styles.buttonSkeleton} />
      </View>
    </View>
  </View>
);

const LoadingSkeleton = () => {
  return (
    <View style={styles.container}>
      <View style={styles.filterContainer}>
        <View style={styles.filterChip} />
        <View style={styles.filterChip} />
        <View style={styles.filterChip} />
      </View>
      
      <View style={styles.listContainer}>
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  filterChip: {
    width: 60,
    height: 32,
    backgroundColor: '#e9ecef',
    borderRadius: 16,
    marginRight: 8,
  },
  listContainer: {
    padding: 16,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 16,
    overflow: 'hidden',
  },
  imageContainer: {
    position: 'relative',
    height: 200,
  },
  imageSkeleton: {
    width: '100%',
    height: '100%',
    backgroundColor: '#e9ecef',
  },
  badgeSkeleton: {
    position: 'absolute',
    top: 12,
    left: 12,
    width: 60,
    height: 28,
    backgroundColor: '#dee2e6',
    borderRadius: 14,
  },
  content: {
    padding: 16,
  },
  titleSkeleton: {
    width: '70%',
    height: 20,
    backgroundColor: '#e9ecef',
    borderRadius: 4,
    marginBottom: 8,
  },
  subtitleSkeleton: {
    width: '90%',
    height: 16,
    backgroundColor: '#e9ecef',
    borderRadius: 4,
    marginBottom: 4,
  },
  descriptionSkeleton: {
    width: '100%',
    height: 14,
    backgroundColor: '#e9ecef',
    borderRadius: 4,
    marginBottom: 16,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  timerSkeleton: {
    width: 80,
    height: 16,
    backgroundColor: '#e9ecef',
    borderRadius: 4,
  },
  buttonSkeleton: {
    width: 90,
    height: 32,
    backgroundColor: '#e9ecef',
    borderRadius: 16,
  },
});

export default LoadingSkeleton;

