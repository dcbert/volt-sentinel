import React, {createContext, useCallback, useContext, useState} from 'react';
import {Animated, StyleSheet, Text, View} from 'react-native';
import {useScrollBottomInset} from '../../hooks/useScrollBottomInset';
import {useTheme} from '../../theme/useTheme';
import {palette} from '../../theme/colors';
import {spacing} from '../../theme/spacing';
import {typography} from '../../theme/typography';

interface ToastState {
  message: string;
  type: 'success' | 'error';
}

interface ToastContextValue {
  showToast: (message: string, type?: 'success' | 'error') => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({children}: {children: React.ReactNode}) {
  const [toast, setToast] = useState<ToastState | null>(null);
  const {accent} = useTheme();
  const bottomInset = useScrollBottomInset(0);
  const opacity = React.useRef(new Animated.Value(0)).current;

  const showToast = useCallback(
    (message: string, type: 'success' | 'error' = 'success') => {
      setToast({message, type});
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.delay(2800),
        Animated.timing(opacity, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start(() => setToast(null));
    },
    [opacity],
  );

  return (
    <ToastContext.Provider value={{showToast}}>
      {children}
      {toast ? (
        <Animated.View
          style={[
            styles.toast,
            {
              opacity,
              bottom: bottomInset,
              borderColor:
                toast.type === 'error' ? '#FF6B6B' : accent.primary,
            },
          ]}>
          <Text style={styles.toastText}>{toast.message}</Text>
        </Animated.View>
      ) : null}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return context;
}

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    backgroundColor: 'rgba(10, 14, 23, 0.95)',
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    zIndex: 999,
  },
  toastText: {
    ...typography.body,
    color: palette.textPrimary,
    textAlign: 'center',
  },
});