import React from 'react';
import { View, TouchableOpacity, Text, ActivityIndicator } from 'react-native';
import { LocationButtonIcon } from '../../utils';

const ButtonComponent = ({
  getCurrentLocation,
  fetchGates,
  resetMap,
  showGatesButton,
  fetchingGates,
  sendingData,
  isGateLoading,
  setIsGateLoading,
}) => {
  return (
    <>
      <TouchableOpacity style={styles.locationButton} onPress={getCurrentLocation}>
        <LocationButtonIcon />
      </TouchableOpacity>
      <TouchableOpacity style={styles.resetButton} onPress={resetMap}>
        <Text style={{ color: '#007AFF', fontSize: 14 }}>Reset All</Text>
      </TouchableOpacity>
      {showGatesButton && (
        <TouchableOpacity
          style={styles.showGatesButton}
          onPress={fetchGates}
          disabled={fetchingGates || sendingData}
        >
          <Text style={styles.showGatesButtonText}>
            {fetchingGates ? "Loading..." : sendingData ? "Sending data..." : "Show Railway Crossings"}
          </Text>
          {(fetchingGates || sendingData) && <ActivityIndicator size="small" color="white" style={styles.loader} />}
        </TouchableOpacity>
      )}
      {isGateLoading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color="white" />
          <Text style={{ color: 'white', marginTop: 10 }}>Fetching Gate Details...</Text>
        </View>
      )}
    </>
  );
};

export default ButtonComponent;

const styles = require('../../styles/google-maps/googleMapsStyles').default;