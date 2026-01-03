'use client';

import { useState, useEffect } from 'react';
import {
  Query,
  onValue,
  off,
  DataSnapshot,
} from 'firebase/database';

export type WithId<T> = T & { id: string };

export interface UseObjectResult<T> {
  data: WithId<T> | null;
  isLoading: boolean;
  error: Error | null;
}

export function useObject<T = any>(
  memoizedQuery: Query | null | undefined
): UseObjectResult<T> {
  const [data, setData] = useState<WithId<T> | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!memoizedQuery) {
      setData(null);
      setIsLoading(false);
      setError(null);
      return;
    }

    setIsLoading(true);

    const handleValue = (snapshot: DataSnapshot) => {
      if (snapshot.exists()) {
        setData({ id: snapshot.key, ...snapshot.val() } as WithId<T>);
      } else {
        setData(null);
      }
      setIsLoading(false);
    };

    const handleError = (err: Error) => {
      console.error("useObject Error:", err);
      setError(err);
      setIsLoading(false);
    };

    onValue(memoizedQuery, handleValue, handleError);

    return () => {
      off(memoizedQuery, 'value', handleValue);
    };
  }, [memoizedQuery]);
  
  if(memoizedQuery && !(memoizedQuery as any).__memo) {
    throw new Error(memoizedQuery + ' was not properly memoized using useMemoFirebase');
  }


  return { data, isLoading, error };
}
