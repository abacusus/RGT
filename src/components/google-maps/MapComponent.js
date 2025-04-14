import React from 'react';
import { View, Text } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import MapViewDirections from 'react-native-maps-directions';

const MapComponent = ({
  region,
  setRegion,
  origin,
  destination,
  routeCoordinates,
  setRouteCoordinates,
  gates,
  mapRef,
  handleGatePress,
  tripMetadata,
  setTripMetadata,
  setShowGatesButton,
}) => {
  return (
    <MapView
      provider={PROVIDER_GOOGLE}
      style={styles.map}
      region={region}
      onRegionChangeComplete={setRegion}
      showsUserLocation={true}
      toolbarEnabled={false}
      ref={mapRef}
    >
      {origin && <Marker coordinate={origin} title="Origin" pinColor="green" />}
      {destination && <Marker coordinate={destination} title="Destination" pinColor="blue" />}
      {origin && destination && (
        <MapViewDirections
          origin={origin}
          destination={destination}
          apikey={GOOGLE_MAPS_API_KEY}
          strokeWidth={3}
          strokeColor="hotpink"
          onReady={result => {
            console.log('MapViewDirections onReady:', result.coordinates); // Debug
            const sampledCoordinates = simplifyCoordinates(result.coordinates);
            setRouteCoordinates(sampledCoordinates);
            setShowGatesButton(true);
            setTripMetadata({
              duration: result.duration,
              distance: result.distance,
            });
          }}
          onError={errorMessage => console.log('MapViewDirections error:', errorMessage)}
        />
      )}
      {gates.map((gate, index) => (
        <Marker
          key={index}
          coordinate={gate.crossingCenter}
          title={gate.name}
          onPress={() => handleGatePress(gate)}
        >
          <View style={styles.clusterMarker}>
            <Text style={styles.clusterText}>{gate.gateNumber}</Text>
          </View>
        </Marker>
      ))}
    </MapView>
  );
};

export default MapComponent;

const styles = require('../../styles/google-maps/googleMapsStyles').default;
import { GOOGLE_MAPS_API_KEY } from '../../config/constants';
import { simplifyCoordinates } from '../../utils'; // Ensure this is imported