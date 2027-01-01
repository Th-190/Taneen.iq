export function getStorage(_app?: unknown): { bucket: string; mock: true } {
  return { bucket: 'mock.appspot.com', mock: true };
}

export function ref(_storage: unknown, path: string): { fullPath: string; mockRef: true } {
  return { fullPath: path, mockRef: true };
}

export function uploadBytesResumable(
  storageRef: { fullPath: string; mockRef: true },
  _data: unknown,
  _metadata?: unknown
) {
  const task = {
    snapshot: { ref: storageRef },
    on(
      _event: string,
      progress?: (snapshot: { bytesTransferred: number; totalBytes: number }) => void,
      error?: (err: unknown) => void,
      complete?: () => void
    ) {
      setTimeout(() => {
        try {
          progress?.({ bytesTransferred: 100, totalBytes: 100 });
          complete?.();
        } catch (err) {
          error?.(err);
        }
      }, 25);
    },
    cancel() {},
  };
  return task;
}

export async function getDownloadURL(storageRef: { fullPath: string }): Promise<string> {
  return `https://firebasestorage.googleapis.com/v0/b/mock.appspot.com/o/${encodeURIComponent(
    storageRef.fullPath
  )}?alt=media`;
}

export async function deleteObject(_storageRef: unknown): Promise<void> {}

export async function getBlob(_storageRef: unknown): Promise<Blob> {
  return new Blob(['mock'], { type: 'image/jpeg' });
}
