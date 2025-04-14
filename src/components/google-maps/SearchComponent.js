import React from 'react';
import { View, TouchableOpacity, FlatList, ActivityIndicator, Text } from 'react-native';
import { SearchBar } from '@rneui/themed';

const SearchComponent = ({
  search,
  setSearch,
  predictions,
  setPredictions,
  searchMode,
  handleTogglePress,
  handlePredictionPress,
  handleUseCurrentLocation,
  predictionLoading,
}) => {
  const updateSearch = async (text) => {
    setSearch(text);
    if (text.length > 2) {
      try {
        const response = await fetch(
          `https://maps.googleapis.com/maps/api/place/autocomplete/json?input=${encodeURIComponent(text)}&key=${GOOGLE_MAPS_API_KEY}`
        );
        const data = await response.json();
        console.log('API Response:', data); // Debug
        if (data.status === 'OK') setPredictions(data.predictions);
        else setPredictions([]);
      } catch (error) {
        console.error('Search error:', error);
        setPredictions([]);
      }
    } else {
      setPredictions([]);
    }
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity style={styles.predictionItem} onPress={() => handlePredictionPress(item)}>
      <Text>{item.description || 'No description available'}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.autocompleteContainer}>
      <View style={styles.searchToggle}>
        <TouchableOpacity
          style={[styles.toggleButton, searchMode === 'origin' && styles.activeToggle]}
          onPress={() => handleTogglePress('origin')}
        >
          <Text>Origin</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.toggleButton, searchMode === 'destination' && styles.activeToggle]}
          onPress={() => handleTogglePress('destination')}
        >
          <Text>Destination</Text>
        </TouchableOpacity>
      </View>
      <SearchBar
        placeholder={searchMode === 'origin' ? "Search Origin" : "Search Destination"}
        value={search}
        onChangeText={updateSearch}
        inputStyle={{ backgroundColor: 'white', color: 'black', padding: 10, fontSize: 16 }}
        containerStyle={{ backgroundColor: 'transparent', borderWidth: 1, borderColor: '#ddd', borderRadius: 8 }}
        inputContainerStyle={{ backgroundColor: 'white', borderRadius: 5, borderWidth: 0 }}
        placeholderTextColor="#888"
        leftIcon={{ type: 'font-awesome', name: 'search', color: 'black' }}
        clearIcon={{ type: 'font-awesome', name: 'times', color: 'black' }}
      />
      {searchMode === 'origin' && (
        <TouchableOpacity style={styles.currentLocationOption} onPress={handleUseCurrentLocation}>
          <Text>📍 Use My Current Location</Text>
        </TouchableOpacity>
      )}
      {predictions.length > 0 && (
        <View style={styles.predictionsContainer}>
          <FlatList
            data={predictions}
            renderItem={renderItem}
            keyExtractor={item => item.place_id}
            keyboardShouldPersistTaps="always"
          />
        </View>
      )}
      {predictionLoading && <ActivityIndicator size="small" color="#0000ff" style={styles.loader} />}
    </View>
  );
};

export default SearchComponent;

const styles = require('../../styles/google-maps/googleMapsStyles').default;
import { GOOGLE_MAPS_API_KEY } from '../../config/constants';