import React from 'react';
import type {SignalDef} from '../../can/types';
import {useCustomSignal} from '../../store/useVehicleStore';
import {SignalListItem} from './SignalListItem';

interface MonitoredSignalRowProps {
  signalKey: string;
  signalName: string;
  messageName: string;
  unit?: string;
  definition?: SignalDef;
}

export const MonitoredSignalRow = React.memo(function MonitoredSignalRow({
  signalKey,
  signalName,
  messageName,
  unit,
  definition,
}: MonitoredSignalRowProps) {
  const liveValue = useCustomSignal(signalKey);

  return (
    <SignalListItem
      signalKey={signalKey}
      signalName={signalName}
      messageName={messageName}
      unit={unit}
      liveValue={liveValue}
      definition={definition}
    />
  );
});