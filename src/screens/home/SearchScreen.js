import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  SafeAreaView, 
  ScrollView,
  TouchableOpacity,
  FlatList,
  StatusBar 
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import UberInput from '../../components/common/UberInput';
import ModernOfferCard from '../../components/offers/ModernOfferCard';
import UberHeader from '../../components/common/UberHeader';
import { COLORS, TYPOGRAPHY, SPACING, COMMON_STYLES, RADIUS, SHADOWS } from '../../constants/theme';

const SearchScreen = ({ navigation }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [recentSearches, setRecentSearches] = useState([
    'Pizza deals',
    'Coffee shops',
    'Burger places',
    'Chinese food'
  ]);
  const [popularSearches] = useState([
    { text: 'Free delivery', icon: 'car-outline', color: '#4CAF50' },
    { text: 'BOGO offers', icon: 'gift-outline', color: '#FF9800' },
    { text: 'Happy hour', icon: 'wine-outline', color: '#E91E63' },
    { text: 'Lunch specials', icon: 'time-outline', color: '#2196F3' },
    { text: 'Desserts', icon: 'ice-cream-outline', color: '#9C27B0' },
    { text: 'Healthy options', icon: 'leaf-outline', color: '#4CAF50' }
  ]);
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  const handleSearch = (query) => {
    setSearchQuery(query);
    if (query.trim()) {
      setIsSearching(true);
      // Simulate search - replace with actual API call
      setTimeout(() => {
        // Mock search results
        setSearchResults([
          {
            id: '1',
            title: 'Pizza Party Deal',
            description: 'Get 2 large pizzas for the price of 1',
            restaurant: {
              name: 'Mario\'s Pizza',
              image: 'https://via.placeholder.com/400x200',
              distance: 0.5,
            },
            discount: '50% OFF',
            expiresAt: new Date(Date.now() + 2 * 60 * 60 * 1000),
            category: 'Food',
          }
        ]);
        setIsSearching(false);
      }, 1000);
    } else {
      setSearchResults([]);
      setIsSearching(false);
    }
  };

  const handleSearchSubmit = () => {
    if (searchQuery.trim() && !recentSearches.includes(searchQuery)) {
      setRecentSearches(prev => [searchQuery, ...prev.slice(0, 3)]);
    }
    handleSearch(searchQuery);
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
  };

  const renderSearchResult = ({ item }) => (
    <ModernOfferCard 
      offer={item} 
      onPress={() => navigation.navigate('OfferDetail', { 
        offer: {
          ...item,
          expiresAt: item.expiresAt.toISOString() // Convert Date to string for serialization
        }
      })}
      style={styles.resultCard}
    />
  );

  const renderEmptySearch = () => (
    <View style={styles.emptyContainer}>
      <Icon name="search" size={64} color={COLORS.textTertiary} />
      <Text style={styles.emptyTitle}>No results found</Text>
      <Text style={styles.emptySubtitle}>
        Try searching for different keywords or check your spelling
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor={COLORS.background} barStyle="dark-content" />
      
      <UberHeader
        title="Search"
        showBackButton={true}
        onLeftPress={() => navigation.goBack()}
      />

      {/* Search Input */}
      <View style={styles.searchContainer}>
        <View style={styles.searchInputContainer}>
          <Icon name="search" size={20} color={COLORS.textSecondary} style={styles.searchLeftIcon} />
          <UberInput
            placeholder="Search for restaurants, deals, cuisine..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={handleSearchSubmit}
            style={styles.searchInput}
          />
          {searchQuery ? (
            <TouchableOpacity onPress={() => handleSearch('')} style={styles.clearButton}>
              <Icon name="close-circle" size={20} color={COLORS.textSecondary} />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.micButton}>
              <Icon name="mic" size={20} color={COLORS.textSecondary} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Search Results */}
      {searchQuery && (
        <FlatList
          data={searchResults}
          renderItem={renderSearchResult}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.resultsContainer}
          ListEmptyComponent={!isSearching ? renderEmptySearch : null}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Search Suggestions */}
      {!searchQuery && (
        <ScrollView style={styles.suggestionsContainer} showsVerticalScrollIndicator={false}>
          {/* Recent Searches */}
          {recentSearches.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Recent searches</Text>
                <TouchableOpacity onPress={clearRecentSearches}>
                  <Text style={styles.clearText}>Clear all</Text>
                </TouchableOpacity>
              </View>
              
              {recentSearches.map((search, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.suggestionItem}
                  onPress={() => handleSearch(search)}
                >
                  <View style={styles.suggestionLeft}>
                    <Icon name="time-outline" size={20} color={COLORS.textSecondary} />
                    <Text style={styles.suggestionText}>{search}</Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => setRecentSearches(prev => prev.filter(item => item !== search))}
                    style={styles.removeButton}
                  >
                    <Icon name="close" size={16} color={COLORS.textTertiary} />
                  </TouchableOpacity>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* Popular Searches */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Popular searches</Text>
            <View style={styles.tagsContainer}>
              {popularSearches.map((search, index) => (
                <TouchableOpacity
                  key={index}
                  style={[styles.tag, { backgroundColor: search.color + '20' }]}
                  onPress={() => handleSearch(search.text)}
                >
                  <Icon name={search.icon} size={16} color={search.color} style={styles.tagIcon} />
                  <Text style={[styles.tagText, { color: search.color }]}>{search.text}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Trending Now */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>🔥 Trending Now</Text>
            <View style={styles.trendingContainer}>
              {[
                { text: 'Pizza Deals', count: '2.3k searches', icon: 'trending-up' },
                { text: 'Coffee Specials', count: '1.8k searches', icon: 'trending-up' },
                { text: 'Burger Offers', count: '1.5k searches', icon: 'trending-up' },
              ].map((trend, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.trendingItem}
                  onPress={() => handleSearch(trend.text)}
                >
                  <View style={styles.trendingLeft}>
                    <Icon name={trend.icon} size={16} color={COLORS.accent} />
                    <Text style={styles.trendingText}>{trend.text}</Text>
                  </View>
                  <Text style={styles.trendingCount}>{trend.count}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Categories */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Browse by category</Text>
            {[
              { name: 'Fast Food', icon: 'fast-food', color: '#FF6B35' },
              { name: 'Coffee & Tea', icon: 'cafe', color: '#8B4513' },
              { name: 'Asian Cuisine', icon: 'restaurant', color: '#E91E63' },
              { name: 'Italian', icon: 'pizza', color: '#FF9800' },
              { name: 'Healthy', icon: 'leaf', color: '#4CAF50' },
              { name: 'Desserts', icon: 'ice-cream', color: '#9C27B0' },
            ].map((category, index) => (
              <TouchableOpacity
                key={index}
                style={styles.categoryItem}
                onPress={() => handleSearch(category.name)}
              >
                <View style={[styles.categoryIcon, { backgroundColor: category.color + '20' }]}>
                  <Icon name={category.icon} size={24} color={category.color} />
                </View>
                <Text style={styles.categoryText}>{category.name}</Text>
                <Icon name="chevron-forward" size={16} color={COLORS.textTertiary} />
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    ...COMMON_STYLES.container,
  },
  
  searchContainer: {
    paddingHorizontal: SPACING.base,
    paddingBottom: SPACING.base,
    backgroundColor: COLORS.background,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    ...SHADOWS.small,
  },
  
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.backgroundSecondary,
    borderRadius: RADIUS.base,
    paddingHorizontal: SPACING.sm,
    ...SHADOWS.small,
  },
  
  searchLeftIcon: {
    marginRight: SPACING.sm,
  },
  
  searchInput: {
    flex: 1,
    marginBottom: 0,
    borderWidth: 0,
    backgroundColor: 'transparent',
  },
  
  clearButton: {
    padding: SPACING.xs,
  },
  
  micButton: {
    padding: SPACING.xs,
  },
  
  resultsContainer: {
    padding: SPACING.base,
    backgroundColor: COLORS.backgroundSecondary,
  },
  
  resultCard: {
    marginBottom: SPACING.base,
  },
  
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: SPACING['5xl'],
  },
  
  emptyTitle: {
    fontSize: TYPOGRAPHY.fontSize.xl,
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    color: COLORS.textSecondary,
    marginTop: SPACING.lg,
    marginBottom: SPACING.sm,
  },
  
  emptySubtitle: {
    fontSize: TYPOGRAPHY.fontSize.base,
    color: COLORS.textTertiary,
    textAlign: 'center',
    paddingHorizontal: SPACING['2xl'],
    lineHeight: TYPOGRAPHY.lineHeight.relaxed * TYPOGRAPHY.fontSize.base,
  },
  
  suggestionsContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  
  section: {
    paddingHorizontal: SPACING.base,
    paddingVertical: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.base,
  },
  
  sectionTitle: {
    fontSize: TYPOGRAPHY.fontSize.lg,
    fontWeight: TYPOGRAPHY.fontWeight.semibold,
    color: COLORS.textPrimary,
  },
  
  clearText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.primary,
    fontWeight: TYPOGRAPHY.fontWeight.medium,
  },
  
  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.sm,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.backgroundSecondary,
    marginBottom: SPACING.xs,
  },
  
  suggestionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  
  suggestionText: {
    flex: 1,
    fontSize: TYPOGRAPHY.fontSize.base,
    color: COLORS.textPrimary,
    marginLeft: SPACING.md,
  },
  
  removeButton: {
    padding: SPACING.sm,
  },
  
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: SPACING.sm,
  },
  
  tag: {
    backgroundColor: COLORS.backgroundSecondary,
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.base,
    paddingVertical: SPACING.sm,
    marginRight: SPACING.sm,
    marginBottom: SPACING.sm,
    flexDirection: 'row',
    alignItems: 'center',
    ...SHADOWS.small,
  },
  
  tagIcon: {
    marginRight: SPACING.xs,
  },
  
  tagText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textSecondary,
    fontWeight: TYPOGRAPHY.fontWeight.medium,
  },
  
  categoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.base,
    paddingHorizontal: SPACING.sm,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.backgroundSecondary,
    marginBottom: SPACING.xs,
    ...SHADOWS.small,
  },
  
  categoryIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.backgroundSecondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.base,
    ...SHADOWS.small,
  },
  
  categoryText: {
    flex: 1,
    fontSize: TYPOGRAPHY.fontSize.base,
    color: COLORS.textPrimary,
    fontWeight: TYPOGRAPHY.fontWeight.medium,
  },
  
  trendingContainer: {
    marginTop: SPACING.sm,
  },
  
  trendingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.sm,
    backgroundColor: COLORS.backgroundSecondary,
    borderRadius: RADIUS.sm,
    marginBottom: SPACING.xs,
    ...SHADOWS.small,
  },
  
  trendingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  trendingText: {
    fontSize: TYPOGRAPHY.fontSize.base,
    color: COLORS.textPrimary,
    fontWeight: TYPOGRAPHY.fontWeight.medium,
    marginLeft: SPACING.sm,
  },
  
  trendingCount: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textSecondary,
    fontWeight: TYPOGRAPHY.fontWeight.medium,
  },
});

export default SearchScreen;

