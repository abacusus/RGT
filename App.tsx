import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import GoogleMapsScreen from './src/screens/GoogleMapsScreen'; // Correct import path
import GateDetailScreen from './src/screens/GateDetailsScreen'; // Correct import path

const Stack = createNativeStackNavigator();

function App(): React.JSX.Element {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Map">
        <Stack.Screen name="Map" component={GoogleMapsScreen} options={{ title: 'Map' }} />
        <Stack.Screen name="GateDetailScreen" component={GateDetailScreen} options={{ title: 'Gate Details' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default App;