import {useEffect} from 'react';
import {
  handleConnectionStatusChange,
  resetConnectionFeedbackState,
} from '../services/connectionFeedback';
import {useVehicleStore} from '../store/useVehicleStore';

export function useConnectionFeedback() {
  useEffect(() => {
    resetConnectionFeedbackState();
    handleConnectionStatusChange(
      useVehicleStore.getState().connectionStatus,
    );

    return useVehicleStore.subscribe(state => {
      handleConnectionStatusChange(state.connectionStatus);
    });
  }, []);
}