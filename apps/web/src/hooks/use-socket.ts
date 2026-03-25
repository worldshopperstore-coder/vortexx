'use client';

import { useEffect, useRef } from 'react';
import { socketService } from '@/services/socket.service';

export function useSocket<T = unknown>(event: string, handler: (data: T) => void) {
  const handlerRef = useRef(handler);
  handlerRef.current = handler;

  useEffect(() => {
    const stable = (data: T) => handlerRef.current(data);
    socketService.on<T>(event, stable);
    return () => socketService.off<T>(event, stable);
  }, [event]);
}

export function useVoiceSocket<T = unknown>(event: string, handler: (data: T) => void) {
  const handlerRef = useRef(handler);
  handlerRef.current = handler;

  useEffect(() => {
    const stable = (data: T) => handlerRef.current(data);
    socketService.onVoice<T>(event, stable);
    return () => socketService.offVoice<T>(event, stable);
  }, [event]);
}
