'use client';

import React, { useEffect, useRef, useState, useCallback, useImperativeHandle, forwardRef } from 'react';

interface CdpEmulatorProps {
  trackingId: string;
  wsEndpoint?: string;
  onSuccess?: () => void;
  onFail?: (error: string) => void;
}

export interface CdpEmulatorHandle {
  disconnect: () => void;
}

export const CdpEmulator = forwardRef<CdpEmulatorHandle, CdpEmulatorProps>(function CdpEmulator({
  trackingId,
  wsEndpoint = 'wss://crawler.staging.upbase.asia/cdp-proxy',
  onSuccess,
  onFail,
}, ref) {
  const [status, setStatus] = useState<string>('Khởi tạo...');
  const [address, setAddress] = useState<string>('about:blank');
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const [isFocused, setIsFocused] = useState<boolean>(false);
  const [deviceSize, setDeviceSize] = useState({ width: 0, height: 0 });

  const screenRef = useRef<HTMLImageElement>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const pendingRequests = useRef<Map<number, { resolve: any; reject: any }>>(new Map());
  const nextMessageId = useRef<number>(1);
  const urlInterval = useRef<NodeJS.Timeout | null>(null);
  const lastMove = useRef<number>(0);

  const onFailRef = useRef(onFail);
  const onSuccessRef = useRef(onSuccess);
  const sessionEndedByServer = useRef(false);
  const navigatedAway = useRef(false);   // guard: chỉ fire onSuccess một lần
  const prevUrl = useRef<string>('');    // URL trước đó để detect navigation

  useEffect(() => {
    onFailRef.current = onFail;
    onSuccessRef.current = onSuccess;
  }, [onFail, onSuccess]);

  const cleanup = useCallback(() => {
    if (urlInterval.current) clearInterval(urlInterval.current);
    if (wsRef.current) {
      wsRef.current.onclose = null;
      wsRef.current.onerror = null;
      wsRef.current.close();
      wsRef.current = null;
    }
    pendingRequests.current.clear();
    setIsConnected(false);
  }, []);

  // Expose disconnect() so the parent page can close the WS immediately
  useImperativeHandle(ref, () => ({
    disconnect: cleanup,
  }), [cleanup]);

  const sendCDP = useCallback((method: string, params: any = {}) => {
    return new Promise((resolve, reject) => {
      const ws = wsRef.current;
      if (!ws || ws.readyState !== WebSocket.OPEN) {
        reject(new Error('WebSocket is not open'));
        return;
      }
      const id = nextMessageId.current++;
      pendingRequests.current.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });
  }, []);

  const updateUrlBar = useCallback(async () => {
    try {
      const res: any = await sendCDP('Runtime.evaluate', {
        expression: 'window.location.href',
        returnByValue: true,
      });
      const currentUrl: string = res?.result?.value ?? '';
      if (!currentUrl) return;

      setAddress(currentUrl);

      // ✅ Phát hiện khi browser rời khỏi trang login → thành công ngay lập tức
      const wasOnLogin = prevUrl.current.includes('/account/login');
      const isOnLogin = currentUrl.includes('/account/login');
      const isRealPage = currentUrl.includes('seller-vn.tiktok.com') || currentUrl.includes('seller.tiktok.com');

      if (wasOnLogin && !isOnLogin && isRealPage && !navigatedAway.current) {
        navigatedAway.current = true;
        // Chuyển UI sang trạng thái chờ BE xử lý xong session, TUYỆT ĐỐI KHÔNG ngắt kết nối sớm
        setStatus('Đăng nhập thành công! Đang chờ máy chủ lưu phiên làm việc (vui lòng đợi 3-5s)...');
      }

      prevUrl.current = currentUrl;
    } catch {
      // Ignore evaluation errors
    }
  }, [sendCDP, cleanup]);

  useEffect(() => {
    if (!trackingId) return;

    sessionEndedByServer.current = false;
    setStatus('Đang kết nối luồng thao tác màn hình...');
    const targetWsUrl = `${wsEndpoint}?trackingId=${encodeURIComponent(trackingId)}`;
    const ws = new WebSocket(targetWsUrl);
    wsRef.current = ws;

    ws.onopen = async () => {
      setStatus('Đã thiết lập kênh điều khiển. Bạn có thể tương tác.');
      setIsConnected(true);

      try {
        await sendCDP('Page.enable');
        await sendCDP('Page.startScreencast', {
          format: 'jpeg',
          quality: 60,
          everyNthFrame: 1,
          maxWidth: 1024,
          maxHeight: 768,
        });

        updateUrlBar();
        urlInterval.current = setInterval(updateUrlBar, 500); // poll nhanh để phát hiện navigation tức thì
      } catch (err) {
        console.error('CDP setup error:', err);
      }
    };

    ws.onmessage = (event) => {
      let msg: any;
      try {
        msg = JSON.parse(event.data);
      } catch (e) {
        return;
      }

      // Handle server-side control message: session ended cleanly (login success/failure)
      if (msg.method === 'Proxy.sessionEnded') {
        sessionEndedByServer.current = true;
        setIsConnected(false);
        if (navigatedAway.current) {
          setStatus('Máy chủ đã lưu phiên làm việc thành công!');
          onSuccessRef.current?.();
        } else {
          setStatus('Phiên đăng nhập đã hoàn tất từ máy chủ.');
          onSuccessRef.current?.();
        }
        return;
      }

      if (msg.id && pendingRequests.current.has(msg.id)) {
        const { resolve, reject } = pendingRequests.current.get(msg.id)!;
        pendingRequests.current.delete(msg.id);
        if (msg.error) reject(msg.error);
        else resolve(msg.result);
        return;
      }

      if (msg.method === 'Page.screencastFrame') {
        const { data, metadata, sessionId } = msg.params;
        sendCDP('Page.screencastFrameAck', { sessionId }).catch(() => { });

        if (screenRef.current) {
          screenRef.current.src = 'data:image/jpeg;base64,' + data;
        }

        setDeviceSize((prev) => {
          if (
            prev.width !== metadata.deviceWidth ||
            prev.height !== metadata.deviceHeight
          ) {
            return {
              width: metadata.deviceWidth,
              height: metadata.deviceHeight,
            };
          }
          return prev;
        });
      }
    };

    ws.onerror = () => {
      setStatus('Lỗi kết nối tới luồng CDP');
      // Real network error — always fire onFail
      onFailRef.current?.('Connection error');
    };

    ws.onclose = () => {
      setIsConnected(false);
      if (sessionEndedByServer.current) {
        // BE closed the connection in a controlled manner (e.g. after login succeeded).
        // Signal success so the page can poll tracking status for the final result.
        setStatus('Phiên làm việc đã kết thúc.');
        onSuccessRef.current?.();
      } else {
        setStatus('Kết nối đã bị đóng.');
        onFailRef.current?.('Connection closed');
      }
    };

    return cleanup;
  }, [trackingId, wsEndpoint, sendCDP, updateUrlBar, cleanup]);

  const dispatchMouse = useCallback(
    (type: string, e: React.MouseEvent) => {
      const ws = wsRef.current;
      if (!deviceSize.width || !deviceSize.height || !ws || ws.readyState !== WebSocket.OPEN) return;

      const rect = screenRef.current?.getBoundingClientRect();
      if (!rect) return;

      const x = Math.round(((e.clientX - rect.left) / rect.width) * deviceSize.width);
      const y = Math.round(((e.clientY - rect.top) / rect.height) * deviceSize.height);

      sendCDP('Input.dispatchMouseEvent', {
        type,
        x,
        y,
        button: e.button === 2 ? 'right' : e.button === 1 ? 'middle' : 'left',
        clickCount: type === 'mouseMoved' ? 0 : 1,
      }).then(() => {
        if (type === 'mouseReleased') setTimeout(updateUrlBar, 300);
      });
    },
    [deviceSize, sendCDP, updateUrlBar]
  );

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    screenRef.current?.focus();
    dispatchMouse('mousePressed', e);
  };

  const handleMouseUp = (e: React.MouseEvent) => {
    e.preventDefault();
    dispatchMouse('mouseReleased', e);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    e.preventDefault();
    if (e.buttons !== 1) return; // Only send mouseMoved when user is holding down left click (dragging)
    const now = Date.now();
    if (now - lastMove.current < 100) return; // Limit dragging events rate (100ms)
    lastMove.current = now;
    dispatchMouse('mouseMoved', e);
  };

  useEffect(() => {
    // Virtual key codes for special keys
    const SPECIAL_KEYS: Record<string, number> = {
      Backspace: 8, Tab: 9, Enter: 13, Escape: 27, Delete: 46,
      ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40,
      Home: 36, End: 35, PageUp: 33, PageDown: 34,
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isFocused || !wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) return;

      const preventKeys = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Backspace', 'Tab', 'Delete', 'Enter'];
      if (preventKeys.includes(e.key)) e.preventDefault();

      const modifiers = (e.altKey ? 1 : 0) | (e.ctrlKey ? 2 : 0) | (e.metaKey ? 4 : 0) | (e.shiftKey ? 8 : 0);

      if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        // Printable character — use insertText which reliably inserts into any focused input
        // including React-controlled inputs and number/OTP fields.
        sendCDP('Input.insertText', { text: e.key });
      } else {
        // Special / non-printable key — use proper keyDown so Chrome handles navigation,
        // Backspace, Enter, etc.
        const vkCode = SPECIAL_KEYS[e.key] ?? e.keyCode;
        sendCDP('Input.dispatchKeyEvent', {
          type: 'keyDown',
          windowsVirtualKeyCode: vkCode,
          key: e.key,
          code: e.code,
          modifiers,
        });
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (!isFocused || !wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) return;

      const modifiers = (e.altKey ? 1 : 0) | (e.ctrlKey ? 2 : 0) | (e.metaKey ? 4 : 0) | (e.shiftKey ? 8 : 0);
      const SPECIAL_KEYS_UP: Record<string, number> = {
        Backspace: 8, Tab: 9, Enter: 13, Escape: 27, Delete: 46,
        ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40,
        Home: 36, End: 35, PageUp: 33, PageDown: 34,
      };
      // Only send keyUp for special keys (insertText handles printable chars fully)
      if (e.key.length !== 1 || e.ctrlKey || e.metaKey || e.altKey) {
        const vkCode = SPECIAL_KEYS_UP[e.key] ?? e.keyCode;
        sendCDP('Input.dispatchKeyEvent', {
          type: 'keyUp',
          windowsVirtualKeyCode: vkCode,
          key: e.key,
          code: e.code,
          modifiers,
        });
      }
    };

    window.addEventListener('keydown', handleKeyDown, { passive: false });
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [isFocused, sendCDP]);

  return (
    <div className="flex flex-col w-full h-full">
      {/* Mock Browser Header */}
      <div className="bg-[#1e293b] rounded-t-xl px-4 py-3 flex items-center gap-4 border-b border-white/5">
        <div className="flex gap-2">
          <div className="w-3 h-3 rounded-full bg-red-500"></div>
          <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
          <div className="w-3 h-3 rounded-full bg-green-500"></div>
        </div>
        <div className="flex-1 max-w-2xl bg-[#0f172a] rounded-md px-3 py-1.5 flex items-center gap-2 border border-white/5">
          <svg className="w-3.5 h-3.5 text-green-500 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
          <input
            type="text"
            className="w-full bg-transparent border-none outline-none text-slate-400 text-xs font-mono"
            value={address}
            readOnly
          />
          <button onClick={updateUrlBar} className="text-slate-500 hover:text-white transition-colors shrink-0">
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67" />
            </svg>
          </button>
        </div>
      </div>

      {/* Screen Wrapper */}
      <div
        className={`relative flex-1 bg-[#090d16] flex flex-col items-center justify-center p-4 border-2 transition-colors rounded-b-xl ${isFocused ? 'border-indigo-500' : 'border-transparent'}`}
      >
        <div className="text-[11px] text-indigo-200/80 mb-2 bg-white/5 px-2 py-1 rounded-full border border-white/10 flex items-center gap-1.5">
          <span>💡</span>
          Khung hình tương tác: Bạn có thể click chuột & gõ văn bản trực tiếp lên màn hình dưới
        </div>

        <div
          className="relative w-full max-w-5xl overflow-hidden rounded-lg bg-black/40 flex items-center justify-center"
          style={{ aspectRatio: deviceSize.width && deviceSize.height ? `${deviceSize.width}/${deviceSize.height}` : '16/9' }}
        >
          <img
            ref={screenRef}
            tabIndex={0}
            alt="Remote Screen"
            className="w-full h-full object-contain cursor-crosshair outline-none"
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            onMouseDown={handleMouseDown}
            onMouseUp={handleMouseUp}
            onMouseMove={handleMouseMove}
            onContextMenu={(e) => e.preventDefault()}
            src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='800' height='500' viewBox='0 0 800 500'><rect width='100%' height='100%' fill='%23090d16'/><text x='50%' y='50%' font-family='sans-serif' font-size='16' fill='%23475569' text-anchor='middle'>Chưa có kết nối. Vui lòng đợi...</text></svg>"
          />

          {!isConnected && (
            <div className="absolute inset-0 bg-[#0f172a]/80 backdrop-blur-sm flex flex-col items-center justify-center gap-4">
              <div className="w-8 h-8 border-2 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin"></div>
              <p className="text-sm font-medium text-slate-300">{status}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
});
