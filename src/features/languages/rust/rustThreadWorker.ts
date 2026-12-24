/** The Web Worker for one of the Rust compiler's threads, or for its files. */
import { runThread, type ThreadJob, type ThreadMessage } from './rustThread'

self.onmessage = ({ data }: MessageEvent<ThreadJob>) => {
  void runThread(data, (message: ThreadMessage) => self.postMessage(message))
}
