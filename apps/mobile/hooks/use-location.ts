import React, { useEffect, useState } from 'react'
import * as Location from 'expo-location'

export const useLocation = () => {
  const [error, setError] = useState("")
  const [latitude, setLatitude] = useState(0);
  const [longitude, setLongitude] = useState(0);

  const getUserLocation = async () => {
    let { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      setError('Permission to access location was denied');
      return;
    }

    let { coords } = await Location.getCurrentPositionAsync();

    if (coords) {
      const { latitude, longitude } = coords;
      // console.log(latitude, longitude);
      setLatitude(latitude);
      setLongitude(longitude);

      let response = await Location.reverseGeocodeAsync({
        latitude,
        longitude,
      });

      // console.log(response);
    } else {
      console.log("Something went wrong");
    }
    // ... proceed to get location
  }

  useEffect(() => {
    getUserLocation()
  }, []);

  return { error, latitude, longitude };
}
