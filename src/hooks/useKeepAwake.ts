import {activateKeepAwake, deactivateKeepAwake} from '@sayem314/react-native-keep-awake';
import {useEffect} from 'react';

export function useKeepAwake() {
  useEffect(() => {
    activateKeepAwake();
    return () => deactivateKeepAwake();
  }, []);
}