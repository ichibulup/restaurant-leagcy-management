import React, { useEffect, useRef, useState } from 'react';
import MapView, { Callout, Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import { shareAsync } from 'expo-sharing';
import { documentDirectory, EncodingType, writeAsStringAsync } from 'expo-file-system/legacy';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { Icon } from '@/components/ui/icon';
import { ArrowLeft, MapPin } from 'lucide-react-native';
import { useTracking } from '@/hooks/use-tracking';
import { StatusBar } from 'expo-status-bar';

export default function Tracking() {
  const router = useRouter();
  const { latitude, longitude, error } = useTracking();

  // @ts-ignore
  const mapRef = useRef<MapView>();
  const navigation = useNavigation();

  useEffect(() => {
    navigation.setOptions({

    })
  }, []);

  useEffect(() => {
    if (latitude && longitude && mapRef.current) {
      // mapRef.current.animateCamera({
      //   center: { latitude, longitude },
      //   zoom: 16,
      // });
      focusMap()
    }
  }, [latitude, longitude]);

  const focusMap = () => {
    // mapRef.current.animateToRegion({
    //   latitude: 21.07323721898352,
    //   latitudeDelta: 1.6314035816929824,
    //   longitude: 105.65447704866529,
    //   longitudeDelta: 0.8066679909825183,
    // })

    if (!latitude || !longitude || !mapRef.current) return;

    mapRef.current.animateCamera({
      center: {
        latitude,
        // latitudeDelta: 1.6314035816929824,
        longitude,
        // longitudeDelta: 0.8066679909825183,
      },
      zoom: 16,
    }, {
      // duration: 1000,
    })
  }

  const [region, setRegion] = useState({
    latitude: latitude || 21.028511,
    // latitude: 21.07323721898352,
    latitudeDelta: 1.6314035816929824,
    // latitudeDelta: 0.02,
    longitude: longitude || 105.804817,
    // longitude: 105.65447704866529,
    longitudeDelta: 0.8066679909825183,
    // longitudeDelta: 0.02,
  });
  const [markers, setMarkers] = useState([]);
  const [draggableMarker, setDraggableMarker] = useState({
    latitude: 21,
    longitude: 105,
  });
  const [loading, setLoading] = useState(true);
  // const [error, setError] = useState(null);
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
        latitude: 20.870677756815945,
        longitude: 105.52447704866529,
        latitudeDelta: 1.6314035816929824,
        longitudeDelta: 0.8066679909825183,
      },
    },
    {
      title: 'Second',
      description: 'This is the second marker',
      location: {
        latitude: 20.88923721898352,
        longitude: 105.56799324159318,
        latitudeDelta: 1.6314035816929824,
        longitudeDelta: 0.8066679909825183,
      },
    },
  ];

  const onRegionChange = (region: any) => {
    // console.log(region);
    setRegion(region);
  };

  const showLocationOfInterest = () => locationOfInterest.map((item, index) => (
    <Marker
      key={index}
      title={item.title}
      description={item.description}
      coordinate={item.location}
    />
  ));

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
      {/* <View className="border-b border-border bg-background px-4 pb-4 pt-16"> */}
      <StatusBar style="dark" />
      <View className="absolute top-0 left-0 right-0 z-50 bg-transparent pt-16 pb-4 px-4 border-b border-transparent">
        <View className="flex-row items-center justify-between gap-3">
          <Button
            onPress={() => router.back()}
            size="icon"
            variant="default"
            className="!bg-white rounded-full p-4 shadow-black/24">
            <Icon as={ArrowLeft} className="size-6 text-black" />
          </Button>
          <View className="flex-1 items-center justify-center">
            {/* <Text className="text-lg font-semibold text-foreground">Maps</Text> */}
          </View>
          <Button
            onPress={focusMap}
            // disabled
            size="icon"
            variant="default"
            className="!bg-white rounded-full p-4 shadow-black/24"
          >
            <Icon
              as={MapPin}
              className="size-6 text-black"
            />
          </Button>
        </View>
      </View>
      <View
        className="flex-1"
        // style={styles.container}
      >
        {(latitude && longitude) ? (
          <MapView
            ref={mapRef}
            // style={styles.map}
            style={{ width: '100%', height: '100%' }}
            // className="w-full h-full"
            provider={PROVIDER_GOOGLE} // Sử dụng Google Maps
            mapType={"standard"}
            initialRegion={{
              latitude: latitude!,
              longitude: longitude!,
              latitudeDelta: 1.6314035816929824,
              longitudeDelta: 0.8066679909825183,
            }}
            onRegionChangeComplete={onRegionChange}
            // onRegionChange={onRegionChange}
            // region={"Vietnam"}
            showsUserLocation
            showsMyLocationButton
          >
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
        ) : (
          <View/>
        )}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { width: '100%', height: '100%' },
});
