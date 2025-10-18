import React, { useRef, useState } from 'react';
import MapView, { Callout, Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { Icon } from '@/components/ui/icon';
import { ArrowLeft } from 'lucide-react-native';
import { documentDirectory, EncodingType, writeAsStringAsync } from 'expo-file-system/legacy';
import { shareAsync } from 'expo-sharing';

export default function Map() {
  const router = useRouter();

  // @ts-ignore
  const mapRef = useRef<MapView>();

  const [region, setRegion] = React.useState({
    latitude: 21.07323721898352,
    latitudeDelta: 1.6314035816929824,
    longitude: 105.65447704866529,
    longitudeDelta: 0.8066679909825183,
  });
  const [markers, setMarkers] = useState([]);
  const [draggableMarker, setDraggableMarker] = useState({
    latitude: 21,
    longitude: 105,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [userLocation, setUserLocation] = useState(null);
  const [userLocationMarker, setUserLocationMarker] = useState(null);
  const [markersData, setMarkersData] = useState([]);
  const [markersDataLoading, setMarkersDataLoading] = useState(true);
  const [markersDataError, setMarkersDataError] = useState(null);
  const [markersDataRefreshing, setMarkersDataRefreshing] = useState(false);
  const [markersDataUserLocation, setMarkersDataUserLocation] = useState(null);
  const [markersDataUserLocationMarker, setMarkersDataUserLocationMarker] = useState(null);
  const [markersDataMarkers, setMarkersDataMarkers] = useState([]);
  const [markersDataMarkersLoading, setMarkersDataMarkersLoading] = useState(true);
  const [markersDataMarkersError, setMarkersDataMarkersError] = useState(null);

  const locationOfInterest = [
    {
      title: 'First',
      description: 'This is the first marker',
      location: {
        latitude: 21.07323721898352,
        longitude: 105.65447704866529,
        latitudeDelta: 1.6314035816929824,
        longitudeDelta: 0.8066679909825183,
      },
    },
    {
      title: 'Second',
      description: 'This is the second marker',
      location: {
        latitude: 22.07323721898352,
        longitude: 105.65447704866529,
        latitudeDelta: 1.6314035816929824,
        longitudeDelta: 0.8066679909825183,
      },
    },
  ];

  const onRegionChange = (region: any) => {
    // console.log(region);
  };

  const showLocationOfInterest = () => {
    return locationOfInterest.map((item, index) => (
      <Marker
        key={index}
        title={item.title}
        description={item.description}
        coordinate={item.location}
      />
    ));
  };

  const takeSnapshotAndShare = async () => {
    const snapshot = await mapRef.current.takeSnapshot({
      width: 360,
      height: 360,
      result: 'base64',
    });

    const uri = `${documentDirectory}-snapshot.png`;

    await writeAsStringAsync(uri, snapshot, { encoding: EncodingType.Base64 });
    await shareAsync(uri)
    // console.log(snapshot);
  };

  return (
    <>
      <View className="border-b border-border bg-background px-4 pb-4 pt-16">
        <View className="flex-row items-center justify-between gap-3">
          <Button
            onPress={() => router.back()}
            size="icon"
            variant="ghost"
            className="rounded-full p-4">
            <Icon as={ArrowLeft} className="size-6" />
          </Button>
          <View className="flex-1 items-center justify-center">
            <Text className="text-lg font-semibold text-foreground">Maps</Text>
          </View>
          <Button
            // onPress={toggleDrawer}
            disabled
            size="icon"
            variant="ghost"
            className="rounded-full p-4">
            {/*<Icon*/}
            {/*  as={SquarePen}*/}
            {/*  className="size-6"*/}
            {/*/>*/}
          </Button>
        </View>
      </View>
      <View
        className="flex-1"
        // style={styles.container}
      >
        <MapView
          ref={mapRef}
          // style={styles.map}
          style={{ width: '100%', height: '100%' }}
          // className="w-full h-full"
          provider={PROVIDER_GOOGLE} // Sử dụng Google Maps
          initialRegion={region}
          onRegionChange={onRegionChange}>
          {showLocationOfInterest()}
          <Marker
            draggable
            pinColor="#FF00AA"
            coordinate={draggableMarker}
            onDragEnd={(e) => setDraggableMarker(e.nativeEvent.coordinate)}
          />
          <Marker
            // draggable
            pinColor="#5500FF"
            coordinate={draggableMarker}
            // onDragEnd={(e) => setDraggableMarker(e.nativeEvent.coordinate)}
          >
            <Callout>
              <View>
                <Text>This is the draggable marker</Text>
                <Text>Drag me around</Text>
                <Text>Latitude: {draggableMarker.latitude}</Text>
                <Text>Longitude: {draggableMarker.longitude}</Text>
              </View>
            </Callout>
          </Marker>
        </MapView>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { width: '100%', height: '100%' },
});
