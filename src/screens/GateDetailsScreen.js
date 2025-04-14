import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, ScrollView, Dimensions } from 'react-native';

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  scrollContainer: {
    flexGrow: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  detailItem: {
    marginBottom: 8,
  },
  detailLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#555',
  },
  detailValue: {
    fontSize: 16,
    color: '#777',
  },
  liveTrainContainer: {
    marginTop: 15,
    padding: 10,
    backgroundColor: '#fff',
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  liveTrainTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
  },
  trainItem: {
    marginBottom: 5,
  },
  trainLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#555',
  },
  trainValue: {
    fontSize: 14,
    color: '#777',
  },
  gateStatusContainer: {
    marginTop: 15,
    padding: 10,
    backgroundColor: '#fff',
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  gateStatusTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
  },
  gateStatusText: {
    fontSize: 16,
    color: '#777',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  errorText: {
    fontSize: 18,
    color: '#333',
  },
});

class ErrorBoundary extends React.Component {
  state = { hasError: false, error: null };

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught error:', error, errorInfo);
  }

  retry = () => this.setState({ hasError: false });

  render() {
    if (this.state.hasError) {
      return (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Something went wrong: {this.state.error.message}</Text>
          <TouchableOpacity onPress={this.retry} style={{ marginTop: 10 }}>
            <Text style={{ color: '#007AFF' }}>Retry</Text>
          </TouchableOpacity>
        </View>
      );
    }
    return this.props.children;
  }
}

function GateDetailScreen({ route }) {
  const [isLoading, setIsLoading] = useState(true);
  const { gate } = route.params || {};

  useEffect(() => {
    if (gate) {
      setTimeout(() => setIsLoading(false), 1000); // Simulate data fetch
    } else {
      setIsLoading(false);
    }
  }, [gate]);

  if (isLoading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#0000ff" />
        <Text>Loading gate details...</Text>
      </View>
    );
  }

  if (!gate) {
    return (
      <View style={styles.container}>
        <Text>No gate data available.</Text>
      </View>
    );
  }

  const safeGate = {
    gateNumber: gate.gateNumber || 'Unknown',
    name: gate.name || 'N/A',
    latitude: gate.latitude || gate.position?.latitude || 'N/A',
    longitude: gate.longitude || gate.position?.longitude || 'N/A',
    route: gate.route || 'N/A',
    nearest_station: {
      name: gate.nearest_station?.name || 'N/A',
      code: gate.nearest_station?.code || 'N/A',
    },
    adjacent_stations: {
      before: { name: gate.adjacent_stations?.before?.name || 'N/A', code: gate.adjacent_stations?.before?.code || 'N/A' },
      after: { name: gate.adjacent_stations?.after?.name || 'N/A', code: gate.adjacent_stations?.after?.code || 'N/A' },
    },
    junctions: {
      before: { name: gate.junctions?.before?.name || 'N/A', code: gate.junctions?.before?.code || 'N/A' },
      after: { name: gate.junctions?.after?.name || 'N/A', code: gate.junctions?.after?.code || 'N/A' },
    },
    live_trains: gate.live_trains || [],
    gate_status: gate.gate_status || 'Unknown',
  };

  return (
    <ErrorBoundary>
      <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
        <View style={styles.scrollContainer}>
          <Text style={styles.title}>Gate {safeGate.gateNumber} Details</Text>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Name:</Text>
            <Text style={styles.detailValue}>{safeGate.name}</Text>
          </View>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Latitude:</Text>
            <Text style={styles.detailValue}>{safeGate.latitude}</Text>
          </View>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Longitude:</Text>
            <Text style={styles.detailValue}>{safeGate.longitude}</Text>
          </View>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Route:</Text>
            <Text style={styles.detailValue}>{safeGate.route}</Text>
          </View>
          {safeGate.nearest_station.name !== 'N/A' && (
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Nearest Station:</Text>
              <Text style={styles.detailValue}>
                {safeGate.nearest_station.name} ({safeGate.nearest_station.code})
              </Text>
            </View>
          )}
          {(safeGate.adjacent_stations.before.name !== 'N/A' || safeGate.adjacent_stations.after.name !== 'N/A') && (
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Adjacent Stations:</Text>
              <Text style={styles.detailValue}>
                Before: {safeGate.adjacent_stations.before.name} ({safeGate.adjacent_stations.before.code})
              </Text>
              <Text style={styles.detailValue}>
                After: {safeGate.adjacent_stations.after.name} ({safeGate.adjacent_stations.after.code})
              </Text>
            </View>
          )}
          {(safeGate.junctions.before.name !== 'N/A' || safeGate.junctions.after.name !== 'N/A') && (
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Junctions:</Text>
              <Text style={styles.detailValue}>
                Before: {safeGate.junctions.before.name} ({safeGate.junctions.before.code})
              </Text>
              <Text style={styles.detailValue}>
                After: {safeGate.junctions.after.name} ({safeGate.junctions.after.code})
              </Text>
            </View>
          )}
          <View style={styles.liveTrainContainer}>
            <Text style={styles.liveTrainTitle}>Live Trains:</Text>
            {safeGate.live_trains.length > 0 ? (
              safeGate.live_trains.map((train, index) => (
                <View style={styles.trainItem} key={index}>
                  <Text style={styles.trainLabel}>Train Number:</Text>
                  <Text style={styles.trainValue}>{train.trainNumber || 'N/A'}</Text>
                  <Text style={styles.trainLabel}>Train Name:</Text>
                  <Text style={styles.trainValue}>{train.trainName || 'N/A'}</Text>
                  <Text style={styles.trainLabel}>Departure:</Text>
                  <Text style={styles.trainValue}>{train.schedule?.departure || 'N/A'}</Text>
                </View>
              ))
            ) : (
              <Text style={styles.detailValue}>No live trains found.</Text>
            )}
          </View>
          <View style={styles.gateStatusContainer}>
            <Text style={styles.gateStatusTitle}>Gate Status:</Text>
            <Text style={styles.gateStatusText}>{safeGate.gate_status}</Text>
          </View>
        </View>
      </ScrollView>
    </ErrorBoundary>
  );
}

export default GateDetailScreen;
