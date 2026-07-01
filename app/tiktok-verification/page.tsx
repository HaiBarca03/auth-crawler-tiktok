'use client';

import React, { Suspense, useRef } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { CdpEmulator, type CdpEmulatorHandle } from '../CdpEmulator';

const TiktokIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    viewBox="0 0 48 48"
    fill="currentColor"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M29.56 1.48c.15 4.3 2.97 7.74 7.21 8.52v6.2c-2.36-.12-4.52-.94-6.32-2.22v14.18c0 8.01-6.5 14.5-14.5 14.5s-14.5-6.5-14.5-14.5 6.5-14.5 14.5-14.5c1.62 0 3.17.26 4.63.76v6.52c-1.45-.63-3-.97-4.63-.97-4.41 0-8 3.59-8 8s3.59 8 8 8 8-3.59 8-8V1.48h5.61z" />
  </svg>
);

// ── Toast overlay ─────────────────────────────────────────────────────────────
type ToastState = { type: 'success' | 'error'; message: string } | null;

function Toast({ toast }: { toast: ToastState }) {
  if (!toast) return null;
  const isSuccess = toast.type === 'success';
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none">
      <div
        className={[
          'flex items-center gap-3 px-6 py-4 rounded-2xl shadow-2xl',
          'text-white font-semibold text-base',
          isSuccess
            ? 'bg-emerald-500/95 shadow-emerald-500/30'
            : 'bg-red-500/95 shadow-red-500/30',
        ].join(' ')}
        style={{ minWidth: 260, animation: 'fadeSlideIn 0.18s ease-out' }}
      >
        <span className="text-2xl">{isSuccess ? '✅' : '❌'}</span>
        <span>{toast.message}</span>
      </div>
      <style>{`
        @keyframes fadeSlideIn {
          from { opacity: 0; transform: translateY(10px) scale(0.97); }
          to   { opacity: 1; transform: translateY(0)    scale(1); }
        }
      `}</style>
    </div>
  );
}

// ── Main component ─────────────────────────────────────────────────────────────
function VerificationContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const trackingId = searchParams.get('trackingId');
  const [isStarting, setIsStarting] = React.useState(false);
  const [formError, setFormError] = React.useState<string | null>(null);
  const [toast, setToast] = React.useState<ToastState>(null);
  const [isVerified, setIsVerified] = React.useState(false);
  const [smeId, setSmeId] = React.useState('1');
  const [storeId, setStoreId] = React.useState('1');
  const cdpRef = useRef<CdpEmulatorHandle>(null);

  React.useEffect(() => {
    const qSme = searchParams.get('smeId');
    const qStore = searchParams.get('storeId');
    if (qSme) setSmeId(qSme);
    if (qStore) setStoreId(qStore);
  }, [searchParams]);

  /** Hiện toast rồi tự redirect sau delayMs, không cần user bấm gì */
  const flashAndRedirect = React.useCallback(
    (type: 'success' | 'error', message: string, delayMs = 1200) => {
      setToast({ type, message });
      if (type === 'success') {
        setIsVerified(true);
        try {
          const stored = localStorage.getItem('connected_accounts');
          const currentAccounts = stored ? JSON.parse(stored) : [];
          const exists = currentAccounts.some((acc: any) => acc.connectedAccount === 'haibarca');
          if (!exists) {
            const newAccount = {
              key: 'verified_tiktok_haibarca_' + Date.now(),
              name: 'Tiktok_Advanced_(haibarca)',
              platform: 'tiktok',
              connectionType: 'advanced',
              status: 'Đang hoạt động',
              duration: 'Vô thời hạn',
              connectedAt: new Date().toLocaleString('vi-VN', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit'
              }),
              connectedAccount: 'haibarca',
              businessCenter: 'Tiktok Business Center'
            };
            localStorage.setItem('connected_accounts', JSON.stringify([newAccount, ...currentAccounts]));
          }
        } catch (e) {
          console.error('Failed to save accounts to localStorage:', e);
        }
      }
      setTimeout(() => router.replace('/'), delayMs);
    },
    [router],
  );

  React.useEffect(() => {
    if (!trackingId) return;

    let stopped = false;
    const interval = setInterval(async () => {
      if (stopped) return;
      try {
        const res = await fetch('http://localhost:3000/graphql', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            query: `
              query GetTracking($trackingId: String!) {
                crawlAuthLoginTracking(trackingId: $trackingId) {
                  success
                  message
                  data { status }
                }
              }
            `,
            variables: { trackingId }
          })
        });
        const json = await res.json();
        const trackingRes = json.data?.crawlAuthLoginTracking;

        if (trackingRes) {
          const status = trackingRes.data?.status;
          if (status === 'failed') {
            stopped = true;
            clearInterval(interval);
            cdpRef.current?.disconnect();
            flashAndRedirect('error', trackingRes.message || 'Xác thực thất bại');
          } else if (status === 'verified') {
            stopped = true;
            clearInterval(interval);
            cdpRef.current?.disconnect();
            flashAndRedirect('success', 'Xác minh thành công! Tài khoản đã kết nối.');
          }
        }
      } catch (err) {
        console.error('Polling error:', err);
      }
    }, 3000);

    return () => { stopped = true; clearInterval(interval); };
  }, [trackingId, flashAndRedirect]);

  // Custom Brand SVGs
  const UpSLogo = () => (
    <img
      src="https://ups.staging.upbase.asia/media/logos/logo-dark.svg"
      alt="UpS"
      className="w-12 h-12 object-contain shrink-0"
    />
  );

  return (
    <>
      <Toast toast={toast} />

      <div className="min-h-screen bg-gray-50 flex font-sans w-full">
        {/* Left Column */}
        <div className="w-[400px] flex-shrink-0 bg-white border-r border-gray-100 flex flex-col p-8">
          {/* Logo Header */}
          <div className="flex items-center gap-2 mb-16 text-gray-800">
            <UpSLogo />
            <span className="text-sm font-medium text-gray-400">&gt; Cài đặt &gt; Tài khoản quảng cáo</span>
          </div>

          {/* Content */}
          <div className="flex-1 mt-12 flex flex-col">
            <div className="flex items-center gap-4 mb-8">
              <div className="w-12 h-12 bg-gray-50 rounded-full border border-gray-100 flex items-center justify-center text-red-500 font-bold">
                upS
              </div>
              <div className="text-gray-300">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M7 16V4M7 4L3 8M7 4L11 8M17 8v12M17 20l-4-4M17 20l4-4" />
                </svg>
              </div>
              <div className="w-12 h-12 bg-black rounded-full flex items-center justify-center text-white">
                <TiktokIcon className="w-8 h-8" />
              </div>
            </div>

            <h1 className="text-2xl font-bold text-gray-900 mb-4 leading-tight">
              Xác thực bảo mật tài khoản<br />TikTok
            </h1>

            <p className="text-gray-500 text-[15px] leading-relaxed mb-8">
              Để đảm bảo an toàn dữ liệu, TikTok yêu cầu xác minh người dùng thực tế. Vui lòng hoàn thành bài kiểm tra bảo mật ở khung bên phải.
            </p>

            {/* Form Login to Start Flow */}
            {!trackingId && (
              <div className="mt-auto bg-gray-50 p-5 rounded-xl border border-gray-100">
                <h3 className="font-semibold text-gray-800 mb-4">Khởi tạo phiên gỡ lỗi</h3>
                {formError && (
                  <div className="mb-4 p-3 bg-red-50 border border-red-100 text-red-600 text-sm rounded-lg flex items-start gap-2">
                    <div className="mt-0.5">⚠️</div>
                    <div className="font-medium">{formError === 'WRONG_CREDENTIALS' ? 'Tài khoản hoặc mật khẩu không chính xác.' : formError}</div>
                  </div>
                )}
                <form
                  className="space-y-3"
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (isStarting) return;
                    setFormError(null);

                    const formData = new FormData(e.currentTarget);
                    const domain = formData.get('domain') as string;
                    const username = formData.get('username') as string;
                    const password = formData.get('password') as string;

                    if (!username || !password) return setFormError('Vui lòng nhập đủ tài khoản/mật khẩu!');

                    setIsStarting(true);
                    try {
                      const res = await fetch('http://localhost:3000/graphql', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                          query: `
                            mutation AuthLogin($input: LoginInput!) {
                              crawlAuthLogin(input: $input) {
                                success
                                message
                                data { trackingId status }
                              }
                            }
                          `,
                          variables: {
                            input: {
                              connectorChannelCode: 'tiktok',
                              domain: domain || 'seller',
                              username,
                              password,
                              smeId: smeId ? Number(smeId) : null,
                              storeId: storeId ? Number(storeId) : null
                            }
                          }
                        })
                      });
                      const json = await res.json();
                      const crawlRes = json.data?.crawlAuthLogin;
                      const newTrackingId = crawlRes?.data?.trackingId;
                      if (crawlRes?.success && newTrackingId) {
                        router.push(`?trackingId=${newTrackingId}`);
                      } else {
                        setFormError(crawlRes?.message || 'Lỗi không xác định từ máy chủ');
                      }
                    } catch (err: any) {
                      setFormError('Lỗi kết nối máy chủ: ' + err.message);
                    } finally {
                      setIsStarting(false);
                    }
                  }}
                >
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Domain TikTok</label>
                    <input name="domain" type="text" defaultValue="seller" className="w-full text-sm px-3 py-2 rounded-lg border border-gray-200 outline-none focus:border-indigo-500 text-black" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Tài khoản</label>
                    <input name="username" type="text" defaultValue="haibarca08022003@gmail.com" className="w-full text-sm px-3 py-2 rounded-lg border border-gray-200 outline-none focus:border-indigo-500 text-black" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Mật khẩu</label>
                    <input name="password" type="password" defaultValue="Hai08022003@" className="w-full text-sm px-3 py-2 rounded-lg border border-gray-200 outline-none focus:border-indigo-500 text-black" />
                  </div>
                  <button type="submit" disabled={isStarting} className="w-full mt-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-medium py-2 rounded-lg transition-colors shadow-sm flex items-center justify-center gap-2">
                    {isStarting && <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>}
                    {isStarting ? 'Đang khởi tạo Playwright...' : 'Bắt đầu kết nối'}
                  </button>
                </form>
              </div>
            )}

            {trackingId && (
              <div className="mt-auto bg-gray-50 p-5 rounded-xl border border-gray-100">
                {isVerified ? (
                  <div className="flex items-center gap-3 text-emerald-600">
                    <div className="w-5 h-5 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin shrink-0" />
                    <span className="font-semibold text-emerald-700">Xác thực thành công, đang chuyển hướng...</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-3 text-indigo-600">
                    <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin shrink-0" />
                    <span className="font-medium text-indigo-700">Đang trong phiên xác thực bảo mật...</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right Column */}
        <div className="flex-1 bg-gray-50 flex flex-col items-center justify-center p-8 lg:p-12">
          {formError && trackingId && (
            <div className="w-full max-w-[1100px] mb-4 p-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl flex items-start gap-3">
              <div className="mt-0.5 text-base">⚠️</div>
              <div className="font-medium">{formError}</div>
            </div>
          )}
          <h2 className="text-xl font-semibold text-gray-800 mb-6">Vùng tương tác trực tiếp</h2>

          <div className="w-full max-w-[1200px] h-[700px] shadow-2xl shadow-black/10 rounded-xl overflow-hidden ring-1 ring-gray-900/5">
            {trackingId ? (
              <CdpEmulator
                ref={cdpRef}
                trackingId={trackingId}
                wsEndpoint={typeof window !== 'undefined' ? `ws://${window.location.hostname}:3000/cdp-proxy` : 'ws://localhost:3000/cdp-proxy'}
                onFail={async (err: string) => {
                  try {
                    const res = await fetch('http://localhost:3000/graphql', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        query: `
                          query GetTracking($trackingId: String!) {
                            crawlAuthLoginTracking(trackingId: $trackingId) {
                              success message data { status }
                            }
                          }
                        `,
                        variables: { trackingId }
                      })
                    });
                    const json = await res.json();
                    const trackingRes = json.data?.crawlAuthLoginTracking;
                    if (trackingRes?.data?.status === 'failed') {
                      flashAndRedirect('error', trackingRes.message || 'Xác thực thất bại');
                      return;
                    }
                  } catch { /* ignore */ }
                  flashAndRedirect('error', err || 'Phiên kết nối đã đóng bất ngờ');
                }}
                onSuccess={async () => {
                  try {
                    const res = await fetch('http://localhost:3000/graphql', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        query: `
                          query GetTracking($trackingId: String!) {
                            crawlAuthLoginTracking(trackingId: $trackingId) {
                              success message data { status }
                            }
                          }
                        `,
                        variables: { trackingId }
                      })
                    });
                    const json = await res.json();
                    const trackingRes = json.data?.crawlAuthLoginTracking;
                    const status = trackingRes?.data?.status;
                    if (status === 'verified') {
                      flashAndRedirect('success', 'Xác minh thành công! Tài khoản đã kết nối.');
                      return;
                    } else if (status === 'failed') {
                      flashAndRedirect('error', trackingRes.message || 'Xác thực thất bại');
                      return;
                    }
                  } catch { /* ignore */ }
                  flashAndRedirect('success', 'Xác minh hoàn tất.');
                }}
              />
            ) : (
              <div className="w-full h-full bg-white flex flex-col items-center justify-center gap-4">
                <div className="text-4xl">⚠️</div>
                <p className="text-gray-500 font-medium">Thiếu tham số trackingId trên URL.</p>
                <p className="text-sm text-gray-400">Vui lòng thử lại từ trang đăng nhập.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

export default function TiktokVerificationPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-50 flex items-center justify-center text-gray-400 font-medium">Đang tải giao diện...</div>}>
      <VerificationContent />
    </Suspense>
  );
}
