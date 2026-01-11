import React, { useEffect, useRef, useState, useCallback } from 'react';
import MapView, { Callout, Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { Icon } from '@/components/ui/icon';
import { ArrowLeft, MapPin } from 'lucide-react-native';
import { useTracking } from '@/hooks/use-tracking';
import { Blank, Indicator } from '@/components/layout/indicator';
import { UserRole } from 'lib/interfaces';
import { isDeliveryRole, resolveParticipantRole } from '@/lib/utils/formatters';

export default function Tracking() {
  const router = useRouter();
  const params = useLocalSearchParams<{ deliveryId?: string; orderId?: string }>();
  const deliveryId = typeof params.deliveryId === 'string' ? params.deliveryId : null;
  const orderId = typeof params.orderId === 'string' ? params.orderId : null;
  const navigation = useNavigation();
  const INITIAL_ZOOM = 14;
  const DELIVERY_PIN_COLOR = '#FFD400';
  const CUSTOMER_PIN_COLOR = '#22C55E';

  const {
    latitude,
    longitude,
    participantLocations,
    isConnected,
    userRole,
    error,
    setTrackingTarget,
    clearTrackingTarget,
  } = useTracking();

  const mapRef = useRef<MapView | null>(null);
  const [isMapReady, setIsMapReady] = useState(false);
  const initialZoomDone = useRef(false);
  const seenParticipantIds = useRef<Set<string>>(new Set());

  useEffect(() => {
    navigation.setOptions({})
  }, []);

  useEffect(() => {
    if (!deliveryId) {
      clearTrackingTarget();
      return;
    }

    setTrackingTarget({ deliveryId, orderId });
    return () => {
      clearTrackingTarget();
    };
  }, [clearTrackingTarget, deliveryId, orderId, setTrackingTarget]);

  const fitToParticipants = useCallback(() => {
    if (!mapRef.current || !isMapReady) return;

    const coordinates = [];
    if (latitude != null && longitude != null) {
      coordinates.push({ latitude, longitude });
    }

    participantLocations.forEach((participant) => {
      const lat = parseFloat(participant.latitude);
      const lng = parseFloat(participant.longitude);
      if (Number.isFinite(lat) && Number.isFinite(lng)) {
        coordinates.push({ latitude: lat, longitude: lng });
      }
    });

    if (coordinates.length === 0) return;

    mapRef.current.fitToCoordinates(coordinates, {
      edgePadding: { top: 120, right: 120, bottom: 120, left: 120 },
      animated: true,
    });
  }, [isMapReady, latitude, longitude, participantLocations]);

  useEffect(() => {
    if (initialZoomDone.current) return;
    if (!isMapReady || latitude == null || longitude == null || !mapRef.current) return;
    if (participantLocations.length > 0) return;

    mapRef.current.animateCamera({
      center: {
        latitude,
        longitude,
      },
      zoom: INITIAL_ZOOM,
    }, {});
    initialZoomDone.current = true;
  }, [isMapReady, latitude, longitude, participantLocations.length]);

  useEffect(() => {
    if (!participantLocations.length || !isMapReady) return;

    const currentIds = new Set(participantLocations.map((participant) => participant.sourceId));
    const hasNewParticipant = Array.from(currentIds).some((id) => !seenParticipantIds.current.has(id));
    if (!hasNewParticipant) return;

    // Auto-fit once when a new participant appears; avoid camera jumps on every update.
    fitToParticipants();
    initialZoomDone.current = true;
    seenParticipantIds.current = currentIds;
  }, [fitToParticipants, isMapReady, participantLocations]);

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

  const showLocationOfInterest = () => locationOfInterest.map((item, index) => (
    <Marker
      key={index}
      title={item.title}
      description={item.description}
      coordinate={item.location}
    />
  ));

  // Render participant markers (delivery staff + customers)
  const renderParticipantMarkers = () => {
    return participantLocations.map((participant) => {
      const lat = parseFloat(participant.latitude);
      const lng = parseFloat(participant.longitude);
      const speed = participant.speedMetersPerSecond ? parseFloat(participant.speedMetersPerSecond) : null;

      if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
        return null;
      }
      
      const participantRole = resolveParticipantRole(participant.role, userRole);

      return (
        <Marker
          key={participant.sourceId}
          coordinate={{
            latitude: lat,
            longitude: lng,
          }}
          pinColor={
            participantRole === UserRole.delivery ? DELIVERY_PIN_COLOR : CUSTOMER_PIN_COLOR
          }
          title={participantRole === UserRole.delivery ? 'Delivery Staff' : 'Customer'}
        >
          <Callout>
            <View className="p-3">
              <Text className="font-semibold">
                {participantRole === UserRole.delivery ? '🚗 Delivery Staff' : '👤 Customer'}
              </Text>
              <Text className="text-xs text-gray-600">
                Lat: {lat.toFixed(6)}
              </Text>
              <Text className="text-xs text-gray-600">
                Long: {lng.toFixed(6)}
              </Text>
              {speed !== null && (
                <Text className="text-xs text-gray-600">
                  Speed: {speed.toFixed(2)} m/s
                </Text>
              )}
              <Text className="text-xs text-gray-500 mt-1">
                {participant.capturedAt ? new Date(participant.capturedAt).toLocaleTimeString() : ''}
              </Text>
            </View>
          </Callout>
        </Marker>
      );
    });
  };

  if (!deliveryId) {
    return (
      <Blank
        title="Thiếu mã giao hàng"
        description="Vui lòng mở màn hình này với deliveryId để theo dõi realtime."
        icon={MapPin}
      />
    );
  }

  if (error) {
    return (
      <Blank
        title="Không thể theo dõi"
        description={error}
        icon={MapPin}
      />
    );
  }

  return (
    <>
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
            <Text className={`text-sm font-medium ${isConnected ? 'text-green-600' : 'text-red-600'}`}>
              {isConnected ? '● Connected' : '● Disconnected'}
            </Text>
          </View>
          <Button
            onPress={fitToParticipants}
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
      <View className="flex-1">
        {latitude != null && longitude != null ? (
          <MapView
            ref={mapRef}
            style={{ width: '100%', height: '100%' }}
            provider={PROVIDER_GOOGLE}
            mapType={"standard"}
            onMapReady={() => setIsMapReady(true)}
            initialRegion={{
              latitude: latitude,
              longitude: longitude,
              latitudeDelta: 1.6314035816929824,
              longitudeDelta: 0.8066679909825183,
            }}
            showsUserLocation
            showsMyLocationButton
          >
            {/* {showLocationOfInterest()} */}
            
            {/* Current user marker */}
            <Marker
              coordinate={{
                latitude,
                longitude,
              }}
              pinColor={isDeliveryRole(userRole) ? DELIVERY_PIN_COLOR : CUSTOMER_PIN_COLOR}
              title={isDeliveryRole(userRole) ? 'You (Delivery)' : 'You (Customer)'}
            >
              <Callout>
                <View className="p-3">
                  <Text className="font-semibold">
                    {isDeliveryRole(userRole) ? '🚗 You (Delivery Staff)' : '👤 You (Customer)'}
                  </Text>
                  <Text className="text-xs text-gray-600">
                    Lat: {latitude.toFixed(6)}
                  </Text>
                  <Text className="text-xs text-gray-600">
                    Long: {longitude.toFixed(6)}
                  </Text>
                </View>
              </Callout>
            </Marker>

            {/* Render other participants */}
            {renderParticipantMarkers()}
          </MapView>
        ) : (
          <Indicator text="Đang lấy vị trí..." />
        )}
      </View>
    </>
  );
}
