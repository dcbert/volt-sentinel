import {canDecoder, resetVehicleProfileDetector} from '../../src/can/decoder';
import {
  formatVehicleDisplayLabel,
  VehicleProfileDetector,
} from '../../src/can/vehicleProfile';
import type {CanFrame} from '../../src/types/can';

function frame(id: number, hex: string): CanFrame {
  const clean = hex.replace(/\s/g, '');
  const bytes = clean.match(/.{1,2}/g) ?? [];
  return {
    busId: 0,
    id,
    data: Uint8Array.from(bytes.map(byte => parseInt(byte, 16))),
    timestamp: Date.now(),
  };
}

describe('Highland registry corrections', () => {
  beforeEach(() => {
    resetVehicleProfileDetector();
  });

  it('decodes BMS_socStatus with socUi at bit 10', () => {
    const result = canDecoder.decodeFrame(frame(0x292, '6ce2b9279e010000'));
    expect(result?.socMin).toBeCloseTo(62, 1);
    expect(result?.socUi).toBeCloseTo(63.2, 1);
    expect(result?.socMax).toBeCloseTo(63.5, 1);
    expect(result?.socAvg).toBeCloseTo(63.2, 1);
  });

  it('decodes BMS_packCurrent with DBC scale -0.1', () => {
    const result = canDecoder.decodeFrame(frame(0x132, 'ca8830ff913e'));
    expect(result?.batteryVoltage).toBeCloseTo(350.18, 2);
    expect(result?.batteryCurrent).toBeCloseTo(20.8, 1);
  });

  it('decodes UI_expectedRange in km with scale 1.6', () => {
    const result = canDecoder.decodeFrame(frame(0x33a, '9e74e3ebfdfff14c'));
    expect(result?.estimatedRangeKm).toBeCloseTo(252.8, 1);
    expect(result?.estimatedRangeMi).toBeCloseTo(157.1, 0);
  });

  it('decodes VCFRONT coolant temps with 11-bit PT inlet', () => {
    const result = canDecoder.decodeFrame(frame(0x321, 'df21a76c026c8025'));
    expect(result?.batteryTempC).toBeCloseTo(19.875, 2);
    expect(result?.coolantTempPowertrainC).toBeCloseTo(17, 1);
    expect(result?.ambientTempC).toBeCloseTo(14, 1);
  });

  it('decodes rear torque from DIS_torque on Highland', () => {
    const result = canDecoder.decodeFrame(frame(0x1d8, '2970000dc0022061'));
    expect(result?.rearTorqueRequest).toBeCloseTo(11.2, 1);
    expect(result?.rearTorqueActual).toBeCloseTo(26, 0);
  });
});

describe('vehicle profile detection', () => {
  it('formats a compact drive header label', () => {
    expect(formatVehicleDisplayLabel('Model 3', 'model3-highland')).toBe(
      'M3 Highland',
    );
    expect(formatVehicleDisplayLabel('Unknown', 'unknown')).toBeNull();
  });
  it('reconstructs VIN when mux 16 arrives after mux 17/18', () => {
    const detector = new VehicleProfileDetector();
    // Synthetic test VIN: 5YJ3E1EA1KF000001 (not a real vehicle)
    detector.observeFrame(frame(0x405, '113345314541314b'));
    detector.observeFrame(frame(0x405, '1246303030303031'));
    detector.observeFrame(frame(0x405, '100000000035594a'));

    expect(detector.getProfile().vin).toBe('5YJ3E1EA1KF000001');
  });

  it('reconstructs VIN and identifies Model 3 Highland from export frames', () => {
    const detector = new VehicleProfileDetector();
    const frames = [
      frame(0x405, '100000000035594a'),
      frame(0x405, '113345314541314b'),
      frame(0x405, '1246303030303031'),
      frame(0x7ff, '01a55449427de100'),
      frame(0x7ff, '0301086de0401e00'),
      frame(0x1d8, '2970000dc0022061'),
    ];

    for (const canFrame of frames) {
      detector.observeFrame(canFrame);
    }

    const profile = detector.getProfile();
    expect(profile.vin).toBe('5YJ3E1EA1KF000001');
    expect(profile.model).toBe('Model 3');
    expect(profile.platform).toBe('model3-highland');
    expect(profile.chassisType).toBe(2);
    expect(profile.drivetrain).toBe('AWD');
  });
});