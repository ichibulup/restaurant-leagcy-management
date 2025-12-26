import * as React from 'react';
import { TrackingContext, TrackingTarget, useTrackingController } from '@/hooks/use-tracking';

const HARD_CODED_ORDER_ID = '9bc83065-3c9b-4cdd-9c06-5231b4284a81';

export function LocationProvider({ children }: React.PropsWithChildren) {
  const [orderId, setOrderId] = React.useState<string | null>(HARD_CODED_ORDER_ID);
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
