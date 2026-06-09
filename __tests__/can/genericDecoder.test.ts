import {exportMessageAsCustomJSON} from '../../src/can/coreExporter';
import {
  decodeCustomMessage,
  decodeGenericSignal,
  readBitsGeneric,
} from '../../src/can/genericDecoder';
import {MSG_DRIVE_STATE} from '../../src/can/messages/drive';
import {MSG_ODOMETER} from '../../src/can/messages/odometer';
import {MSG_SOC} from '../../src/can/messages/soc';
import {MSG_SPEED} from '../../src/can/messages/speed';
import {MSG_TEMPS} from '../../src/can/messages/temps';
import {extractSignals} from '../../src/can/bitExtractor';
import {CanDecoder} from '../../src/can/decoder';
import {
  clearDynamicMessages,
  addDynamicMessages,
} from '../../src/can/registry';
import {fileToCustomMessageDefs} from '../../src/can/validation/customMessageSchema';
import type {CanFrame} from '../../src/types/can';
import type {CustomMessageDef} from '../../src/can/types';

function frame(id: number, bytes: number[]): CanFrame {
  return {
    busId: 0,
    id,
    data: Uint8Array.from(bytes),
    timestamp: Date.now(),
  };
}

function encodeSpeedFrame(speedKph: number): number[] {
  const data = new Array(8).fill(0);
  const raw = Math.round((speedKph + 40) / 0.08);
  for (let i = 0; i < 12; i++) {
    const bitIndex = 12 + i;
    const byteIndex = Math.floor(bitIndex / 8);
    const bitInByte = bitIndex % 8;
    if ((raw >> i) & 1) {
      data[byteIndex] |= 1 << bitInByte;
    }
  }
  return data;
}

function coreToCustomDef(
  message: typeof MSG_SPEED,
  customId: number,
): CustomMessageDef {
  const json = exportMessageAsCustomJSON(message);
  const defs = fileToCustomMessageDefs({
    ...json,
    messages: json.messages.map(item => ({...item, id: customId})),
  });
  return defs[0];
}

describe('genericDecoder', () => {
  afterEach(() => {
    clearDynamicMessages();
  });

  it('parity: 0x257 speed matches core decoder', () => {
    const speedKph = 87.3;
    const bytes = encodeSpeedFrame(speedKph);
    const customDef = coreToCustomDef(MSG_SPEED, 0x999);
    const decoded = decodeCustomMessage(customDef, Uint8Array.from(bytes));
    const coreValues = extractSignals(Uint8Array.from(bytes), MSG_SPEED.signals);

    expect(decoded.VehicleSpeed_speedRaw).toBeCloseTo(coreValues.speedRaw, 1);
    expect(decoded.VehicleSpeed_speedRaw).toBeCloseTo(speedKph, 0);
  });

  it('parity: 0x292 SOC matches core decoder', () => {
    const bytes = [0x64, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00];
    const customDef = coreToCustomDef(MSG_SOC, 0x998);
    const decoded = decodeCustomMessage(customDef, Uint8Array.from(bytes));
    const coreValues = extractSignals(Uint8Array.from(bytes), MSG_SOC.signals);

    expect(decoded.StateOfCharge_socUi).toBeCloseTo(coreValues.socUi, 2);
  });

  it('parity: 0x118 drive state matches core decoder', () => {
    const bytes = new Array(8).fill(0);
    bytes[2] = 0x80;
    const customDef = coreToCustomDef(MSG_DRIVE_STATE, 0x997);
    const decoded = decodeCustomMessage(customDef, Uint8Array.from(bytes));
    const coreValues = extractSignals(
      Uint8Array.from(bytes),
      MSG_DRIVE_STATE.signals,
    );

    expect(decoded.DriveState_gear).toBe(coreValues.gear);
  });

  it('parity: 0x321 temps matches core decoder', () => {
    const bytes = [0x20, 0x01, 0x00, 0x80, 0x00, 0x00, 0x00, 0x00];
    const customDef = coreToCustomDef(MSG_TEMPS, 0x996);
    const decoded = decodeCustomMessage(customDef, Uint8Array.from(bytes));
    const coreValues = extractSignals(Uint8Array.from(bytes), MSG_TEMPS.signals);

    expect(decoded.CoolantAmbientTemps_batteryTempC).toBeCloseTo(
      coreValues.batteryTempC,
      2,
    );
  });

  it('parity: 0x3B6 odometer matches core decoder', () => {
    const bytes = [0x10, 0x27, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00];
    const customDef = coreToCustomDef(MSG_ODOMETER, 0x995);
    const decoded = decodeCustomMessage(customDef, Uint8Array.from(bytes));
    const coreValues = extractSignals(
      Uint8Array.from(bytes),
      MSG_ODOMETER.signals,
    );

    expect(decoded.Odometer_odometerMeters).toBe(coreValues.odometerMeters);
  });

  it('handles signed extraction', () => {
    const bytes = new Array(8).fill(0);
    bytes[0] = 0xff;
    const value = decodeGenericSignal(Uint8Array.from(bytes), {
      name: 'signedValue',
      startBit: 0,
      bitLength: 8,
      isSigned: true,
      byteOrder: 'intel',
      scale: 1,
      offset: 0,
    });
    expect(value).toBe(-1);
  });

  it('motorola and intel produce different reads for same frame', () => {
    const bytes = [0b10101010, 0, 0, 0, 0, 0, 0, 0];
    const intel = readBitsGeneric(Uint8Array.from(bytes), 0, 8, 'intel');
    const motorola = readBitsGeneric(Uint8Array.from(bytes), 0, 8, 'motorola');
    expect(intel).not.toBe(motorola);
  });

  it('valueTable lookup returns string when hit', () => {
    const bytes = new Array(8).fill(0);
    bytes[2] = 0x80;
    const value = decodeGenericSignal(Uint8Array.from(bytes), {
      name: 'gear',
      startBit: 21,
      bitLength: 3,
      isSigned: false,
      byteOrder: 'intel',
      valueTable: {4: 'D'},
    });
    expect(value).toBe('D');
  });

  it('clamps to min and max', () => {
    const bytes = new Array(8).fill(0);
    bytes[0] = 0xff;
    const value = decodeGenericSignal(Uint8Array.from(bytes), {
      name: 'bounded',
      startBit: 0,
      bitLength: 8,
      isSigned: false,
      byteOrder: 'intel',
      scale: 1,
      min: 0,
      max: 100,
    });
    expect(value).toBe(100);
  });

  it('integration round-trip decode via CanDecoder', () => {
    const speedKph = 65;
    const customDef = coreToCustomDef(MSG_SPEED, 0x994);
    addDynamicMessages([customDef]);

    const decoder = new CanDecoder();
    decoder.setCustomMessageDefs([customDef]);
    const result = decoder.decodeBatch([frame(0x994, encodeSpeedFrame(speedKph))]);

    expect(result.customSignals.VehicleSpeed_speedRaw?.value).toBeCloseTo(
      speedKph,
      0,
    );
  });
});