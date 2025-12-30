import * as React from 'react';
import { TrackingContext, TrackingTarget, useTrackingController } from '@/hooks/use-tracking';

export function LocationProvider({ children }: React.PropsWithChildren) {
  const [orderId, setOrderId] = React.useState<string | null>(null);
  const [deliveryId, setDeliveryId] = React.useState<string | null>(null);

  const trackingId = deliveryId ?? orderId;
  const trackingState = useTrackingController(trackingId);

  const setTrackingTarget = React.useCallback((target: TrackingTarget | null) => {
    if (!target) {
      setOrderId(null);
      setDeliveryId(null);
      return;
    }

    setOrderId(target.orderId ?? null);
    setDeliveryId(target.deliveryId ?? null);
  }, []);

  const clearTrackingTarget = React.useCallback(() => {
    setOrderId(null);
    setDeliveryId(null);
  }, []);

  return (
    <TrackingContext.Provider
      value={{
        ...trackingState,
        trackingId,
        orderId,
        deliveryId,
        setTrackingTarget,
        clearTrackingTarget,
      }}
    >
      {children}
    </TrackingContext.Provider>
  );
}
