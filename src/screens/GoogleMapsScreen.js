import React, { useEffect, useState, useRef } from 'react';
import { View, StyleSheet, ActivityIndicator, Text, Platform, PermissionsAndroid, Alert, Linking } from 'react-native';
import MapComponent from '../components/google-maps/MapComponent';
import SearchComponent from '../components/google-maps/SearchComponent';
import ButtonComponent from '../components/google-maps/ButtonComponent';
import { fetchGates, sendDataToBackend, calculateRouteLength, simplifyCoordinates, clusterCrossings, haversine } from '../utils';
import { useNavigation } from '@react-navigation/native';
import GetLocation from 'react-native-get-location';
import Geolocation from '@react-native-community/geolocation';

export default function GoogleMapsScreen() {
  const [origin, setOrigin] = useState(null);
  const [destination, setDestination] = useState(null);
  const [region, setRegion] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [predictions, setPredictions] = useState([]);
  const [userLocation, setUserLocation] = useState(null);
  const [routeCoordinates, setRouteCoordinates] = useState([]);
  const [gates, setGates] = useState([]);
  const [showGatesButton, setShowGatesButton] = useState(false);
  const [fetchingGates, setFetchingGates] = useState(false);
  const [sendingData, setSendingData] = useState(false);
  const [searchMode, setSearchMode] = useState('destination');
  const [selectedGate, setSelectedGate] = useState(null);
  const [isGateLoading, setIsGateLoading] = useState(false);
  const [isModeReady, setIsModeReady] = useState(true);
  const [predictionLoading, setPredictionLoading] = useState(false);
  const [tripMetadata, setTripMetadata] = useState({ duration: null, distance: null });
  const mapRef = useRef(null);
  const navigation = useNavigation();

  useEffect(() => {
    checkPermissionsAndFetchLocation();
  }, []);

  useEffect(() => {
    console.log('Mode confirmed as:', searchMode);
    setSearch('');
    return () => console.log('Cleanup for searchMode change');
  }, [searchMode]);

  async function checkPermissionsAndFetchLocation() {
    if (Platform.OS === 'android') {
      const granted = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION);
      console.log('Permission granted:', granted);
      if (granted === PermissionsAndroid.RESULTS.GRANTED) {
        checkIfGpsEnabled();
      } else {
        Alert.alert("Permission Denied", "Location access is required.");
        setLoading(false);
      }
    } else {
      checkIfGpsEnabled();
    }
  }

  function checkIfGpsEnabled() {
    GetLocation.getCurrentPosition({
      enableHighAccuracy: true,
      timeout: 5000,
    })
      .then(loc => {
        console.log('Location retrieved:', loc);
        const newLocation = {
          latitude: loc.latitude,
          longitude: loc.longitude,
          latitudeDelta: 0.015,
          longitudeDelta: 0.0121,
        };
        setRegion(newLocation);
        setUserLocation(newLocation);
        setOrigin(newLocation);
        setLoading(false);
      })
      .catch(error => {
        console.error('GetLocation error:', error.code, error.message);
        Geolocation.getCurrentPosition(
          position => {
            console.log('Fallback location retrieved:', position);
            const newLocation = {
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
              latitudeDelta: 0.015,
              longitudeDelta: 0.0121,
            };
            setRegion(newLocation);
            setUserLocation(newLocation);
            setOrigin(newLocation);
            setLoading(false);
          },
          error => {
            console.error('Geolocation error:', error.code, error.message);
            Alert.alert("Enable GPS", "Please turn on your location services.", [
              { text: "Cancel", style: "cancel" },
              { text: "Turn On", onPress: () => Linking.openSettings() },
            ]);
            setLoading(false);
          },
          { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
        );
      });
  }

  const getCurrentLocation = () => {
    Geolocation.getCurrentPosition(
      position => {
        const { latitude, longitude } = position.coords;
        const newLocation = { latitude, longitude, latitudeDelta: 0.015, longitudeDelta: 0.0121 };
        setOrigin(newLocation);
        setRegion(newLocation);
        setUserLocation(newLocation);
      },
      error => Alert.alert("Error", "Could not retrieve current location: " + error.message),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
    );
  };

  const handlePredictionPress = async (prediction) => {
    if (!isModeReady || predictionLoading) return;
    setPredictionLoading(true);
    console.log('handlePredictionPress called, current searchMode:', searchMode);
    setSearch(prediction.description);
    setPredictions([]);
    try {
      const detailsResponse = await fetch(
        `https://maps.googleapis.com/maps/api/place/details/json?place_id=${prediction.place_id}&key=${GOOGLE_MAPS_API_KEY}`
      );
      if (!detailsResponse.ok) throw new Error("Failed to retrieve location details.");
      const detailsData = await detailsResponse.json();
      if (detailsData.status === 'OK') {
        const locationDetails = detailsData.result?.geometry?.location;
        const newLocation = {
          latitude: Number(locationDetails.lat),
          longitude: Number(locationDetails.lng),
          latitudeDelta: 0.015,
          longitudeDelta: 0.0121,
        };
        if (searchMode === 'origin') {
          console.log('Setting origin to:', newLocation);
          setOrigin(newLocation);
        } else {
          console.log('Setting destination to:', newLocation);
          setDestination(newLocation);
          setRegion(newLocation);
        }
      } else {
        Alert.alert("Error", "Failed to retrieve location details.");
      }
    } catch (error) {
      Alert.alert("Error", "Failed to retrieve location details.");
    } finally {
      setPredictionLoading(false);
    }
  };

  const handleUseCurrentLocation = () => {
    if (userLocation) {
      setOrigin(userLocation);
      setSearch('My Current Location');
      setPredictions([]);
    }
  };

  const handleGatePress = (gate) => {
    console.log('handleGatePress called with gate:', gate); // Debug
    setSelectedGate(gate);
    sendDataToBackend({ gates, routeCoordinates, selectedGateId: Number(gate.gateNumber), setIsGateLoading, navigation });
  };

  const handleTogglePress = (mode) => {
    console.log('Switching to', mode, 'mode');
    setIsModeReady(false);
    setSearchMode(mode);
    setTimeout(() => setIsModeReady(true), 100);
  };

  const resetMap = () => {
    setOrigin(null);
    setDestination(null);
    setRegion(userLocation || null);
    setRouteCoordinates([]);
    setGates([]);
    setShowGatesButton(false);
    setSearch('');
    setPredictions([]);
  };

  const wrappedFetchGates = () => {
    if (routeCoordinates.length === 0) {
      Alert.alert("Error", "No route coordinates available.");
      return;
    }
    fetchGates(routeCoordinates, setGates, setFetchingGates);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#00aaff" animating={true} />
        <Text style={styles.loadingText}>Loading your location...</Text>
        <Text style={styles.loadingSubText}>Please wait while we prepare the map!</Text>
      </View>
    );
  }

  if (!region) {
    return (
      <View style={styles.container}>
        <Text>Please enable location services to continue.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <SearchComponent
        search={search}
        setSearch={setSearch}
        predictions={predictions}
        setPredictions={setPredictions}
        searchMode={searchMode}
        handleTogglePress={handleTogglePress}
        handlePredictionPress={handlePredictionPress}
        handleUseCurrentLocation={handleUseCurrentLocation}
        predictionLoading={predictionLoading}
      />
      <MapComponent
        region={region}
        setRegion={setRegion}
        origin={origin}
        destination={destination}
        routeCoordinates={routeCoordinates}
        setRouteCoordinates={setRouteCoordinates}
        gates={gates}
        mapRef={mapRef}
        handleGatePress={handleGatePress}
        tripMetadata={tripMetadata}
        setTripMetadata={setTripMetadata}
        setShowGatesButton={setShowGatesButton}
      />
      <ButtonComponent
        getCurrentLocation={getCurrentLocation}
        fetchGates={wrappedFetchGates}
        resetMap={resetMap}
        showGatesButton={showGatesButton}
        fetchingGates={fetchingGates}
        sendingData={sendingData}
        isGateLoading={isGateLoading}
        setIsGateLoading={setIsGateLoading}
      />
      {tripMetadata.duration && tripMetadata.distance && (
        <Text style={styles.metadataText}>
          Duration: {(tripMetadata.duration / 60).toFixed(2)} min | Distance: {(tripMetadata.distance / 1000).toFixed(2)} km
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  ...require('../styles/google-maps/googleMapsStyles').default,
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f0f4f8',
  },
  loadingText: {
    fontSize: 20,
    color: '#00aaff',
    marginTop: 10,
    fontWeight: 'bold',
  },
  loadingSubText: {
    fontSize: 14,
    color: '#666',
    marginTop: 5,
  },
});

import { GOOGLE_MAPS_API_KEY } from '../config/constants';