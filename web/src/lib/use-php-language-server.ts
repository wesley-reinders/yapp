import { useEffect, useState } from 'react';
import { monaco } from './monaco';

export function usePhpLanguageServer() {
  const [status, setStatus] = useState('Connecting PHP…');

  useEffect(() => {
    const protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
    const socket = new WebSocket(`${protocol}//${location.host}/php-language-server`);

    socket.onopen = () => {
      new monaco.lsp.MonacoLspClient(monaco.lsp.WebSocketTransport.fromWebSocket(socket));
      setStatus('Indexing PHP…');
    };

    socket.addEventListener('message', ({ data }) => {
      const message = JSON.parse(data);
      if (message.method !== 'window/logMessage') return;

      const logMessage = message.params?.message;
      if (logMessage?.startsWith('Indexer: Indexing finished.')) {
        setStatus('PHP IntelliSense');
      }
    });

    socket.onclose = () => setStatus('PHP IntelliSense offline');

    return () => {
      socket.onopen = null;
      socket.onclose = null;
      socket.close();
    };
  }, []);

  return status;
}
