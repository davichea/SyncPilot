import { useEffect, useState } from 'react';
import type { UpdateStatus } from '../../shared/types';

export function useUpdate() {
  const [status, setStatus] = useState<UpdateStatus | null>(null);

  useEffect(() => {
    window.copier.onUpdate(setStatus);
    window.copier.getUpdate().then(setStatus); // it may have started before the screen
  }, []);

  return status;
}
