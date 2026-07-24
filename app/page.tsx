"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Button,
  Table,
  Modal,
  Space,
  Breadcrumb,
  Tooltip,
  message,
  Empty,
  Tag,
  Popconfirm,
  Input
} from "antd";
import {
  HomeOutlined,
  BarChartOutlined,
  FileTextOutlined,
  AppstoreOutlined,
  SettingOutlined,
  QuestionCircleOutlined,
  ShopOutlined,
  NotificationOutlined,
  CloseOutlined,
  InfoCircleOutlined,
  StarFilled,
  MenuUnfoldOutlined,
  MenuFoldOutlined,
  DeleteOutlined,
  PlusOutlined,
  LeftOutlined
} from "@ant-design/icons";
import { CdpEmulator } from "./CdpEmulator";

const BACKEND_GRAPHQL_URL = 'https://crawler.staging.upbase.asia/graphql';
const BACKEND_WS_URL = 'wss://crawler.staging.upbase.asia/cdp-proxy';

// Custom Brand SVGs
const UpSLogo = () => (
  <img
    src="https://ups.staging.upbase.asia/media/logos/logo-dark.svg"
    alt="UpS"
    className="w-12 h-12 object-contain shrink-0"
  />
);

const ShopeeLogo = () => (
  <img
    src="https://static.vecteezy.com/system/resources/thumbnails/071/673/747/small_2x/shopee-logo-circular-shopee-ecommerce-symbol-free-png.png"
    alt="Shopee"
    className="w-5 h-5 object-contain shrink-0"
  />
);

const TiktokLogo = () => (
  <img
    src="https://cdn-icons-png.magnific.com/512/3116/3116491.png"
    alt="Tiktok"
    className="w-5 h-5 object-contain shrink-0"
  />
);

interface Account {
  key: string;
  name: string;
  platform: "shopee" | "tiktok";
  connectionType: "api" | "advanced";
  status: string;
  duration: string;
  connectedAt: string;
  connectedAccount: string;
  businessCenter: string;
}

export default function Home() {
  const router = useRouter();
  // Modal states
  const [isModal1Open, setIsModal1Open] = useState(false);
  const [isModal2Open, setIsModal2Open] = useState(false);
  const [isModal3Open, setIsModal3Open] = useState(false);
  const [isModal4Open, setIsModal4Open] = useState(false);

  // Connection tracking states
  const [trackingId, setTrackingId] = useState("");

  // Form states for login modal
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [smeId, setSmeId] = useState("1");
  const [storeId, setStoreId] = useState("1");

  // Connection selections
  const [selectedPlatform, setSelectedPlatform] = useState<"shopee" | "tiktok">("shopee");
  const [selectedConnectionType, setSelectedConnectionType] = useState<"api" | "advanced">("advanced");

  // Connected accounts simulation
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load from localStorage and URL params on mount
  React.useEffect(() => {
    const stored = localStorage.getItem("connected_accounts");
    if (stored) {
      try {
        setAccounts(JSON.parse(stored));
      } catch (e) {
        console.error(e);
      }
    }
    setIsLoaded(true);

    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const querySmeId = params.get("smeId");
      const queryStoreId = params.get("storeId");
      if (querySmeId) setSmeId(querySmeId);
      if (queryStoreId) setStoreId(queryStoreId);
    }
  }, []);

  // Save to localStorage when accounts state changes
  React.useEffect(() => {
    if (isLoaded) {
      localStorage.setItem("connected_accounts", JSON.stringify(accounts));
    }
  }, [accounts, isLoaded]);

  // Secondary sidebar collapse
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Handle open modal 1
  const handleOpenAddModal = () => {
    setSelectedPlatform("shopee");
    setIsModal1Open(true);
  };

  // Handle Modal 1 submit (Thêm button)
  const handleModal1Next = () => {
    setIsModal1Open(false);
    setIsModal2Open(true);
  };

  // Handle Modal 2 transition (Tiếp tục button)
  const handleModal2Next = () => {
    if (selectedPlatform === "tiktok" && selectedConnectionType === "advanced") {
      setIsModal2Open(false);
      setIsModal3Open(true);
    } else {
      handleModal2Submit();
    }
  };

  // Handle Modal 2 submit (Tiếp tục button)
  const handleModal2Submit = () => {
    setLoading(true);
    setIsModal2Open(false);

    const platformName = selectedPlatform === "shopee" ? "Shopee" : "Tiktok";
    // Simulate connection delay
    const hideLoadingMsg = message.loading(`Đang xử lý kết nối tài khoản quảng cáo ${platformName}...`, 0);

    setTimeout(() => {
      hideLoadingMsg();
      setLoading(false);

      // Add mock account to the table
      const newAccount: Account = {
        key: Date.now().toString(),
        name: selectedPlatform === "shopee"
          ? (selectedConnectionType === "advanced" ? "Shopee_Ad_Advanced_HQ" : "Shopee_Ad_API_Standard")
          : (selectedConnectionType === "advanced" ? "Tiktok_Ad_Advanced_Agency" : "Tiktok_Ad_API_Official"),
        platform: selectedPlatform,
        connectionType: selectedConnectionType,
        status: "Đang hoạt động",
        duration: "Vô thời hạn",
        connectedAt: new Date().toLocaleString("vi-VN", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit"
        }),
        connectedAccount: selectedPlatform === "shopee" ? "shopee_vietnam_shop" : "tiktok_vietnam_channel",
        businessCenter: selectedPlatform === "shopee"
          ? (selectedConnectionType === "advanced" ? "UpBase Business Center" : "-")
          : (selectedConnectionType === "advanced" ? "Tiktok Business Center" : "-")
      };

      setAccounts((prev) => [newAccount, ...prev]);
      message.success(`Kết nối tài khoản ${platformName} thành công!`);
    }, 1200);
  };

  // Handle Modal 3 submit (Đăng nhập button)
  const handleModal3Submit = async () => {
    if (!username.trim() || !password.trim()) {
      message.warning("Vui lòng nhập đầy đủ tên tài khoản và mật khẩu.");
      return;
    }
    setLoading(true);
    setIsModal3Open(false);

    const hideLoadingMsg = message.loading("Đang khởi tạo phiên kết nối bảo mật...", 0);

    try {
      // Gửi request tới GraphQL backend chính thức nếu có chạy
      const res = await fetch(BACKEND_GRAPHQL_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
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
              connectorChannelCode: "tiktok",
              domain: "seller",
              username: username.trim(),
              password: password.trim(),
              smeId: smeId ? Number(smeId) : null,
              storeId: storeId ? Number(storeId) : null
            }
          }
        })
      });

      const json = await res.json();
      const crawlRes = json.data?.crawlAuthLogin;
      const newTrackingId = crawlRes?.data?.trackingId;

      hideLoadingMsg();
      setLoading(false);

      if (crawlRes?.success && newTrackingId) {
        router.push(`/tiktok-verification?trackingId=${newTrackingId}&smeId=${smeId}&storeId=${storeId}`);
      } else {
        // Sai tài khoản/mật khẩu
        message.error(crawlRes?.message || "Đăng nhập thất bại. Vui lòng kiểm tra lại tài khoản.");
        setIsModal3Open(true); // Quay lại nhập mật khẩu
      }
    } catch (err: any) {
      hideLoadingMsg();
      setLoading(false);
      message.error("Lỗi kết nối máy chủ: " + err.message);
      setIsModal3Open(true); // Quay lại nhập mật khẩu
    }
  };

  // Handle CDP connection callbacks
  const handleCdpSuccess = () => {
    setIsModal4Open(false);

    // Thêm tài khoản Tiktok vào bảng
    const newAccount: Account = {
      key: Date.now().toString(),
      name: `Tiktok_Ad_Advanced_(${username || "tiktok_seller"})`,
      platform: "tiktok",
      connectionType: "advanced",
      status: "Đang hoạt động",
      duration: "Vô thời hạn",
      connectedAt: new Date().toLocaleString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      }),
      connectedAccount: username || "tiktok_seller",
      businessCenter: "Tiktok Business Center"
    };

    setAccounts((prev) => [newAccount, ...prev]);
    message.success("Xác minh thành công! Tài khoản đã kết nối.");

    // Clear credentials form
    setUsername("");
    setPassword("");
    setTrackingId("");
  };

  const handleCdpFail = (err: string) => {
    setIsModal4Open(false);
    message.error(err || "Kết nối CDP thất bại hoặc bị đóng.");
    setIsModal3Open(true); // Trở về màn nhập login để thao tác lại
  };

  // Polling backend for tracking status (Real mode)
  React.useEffect(() => {
    if (!trackingId || trackingId.startsWith("mock_")) return;

    let stopped = false;
    const interval = setInterval(async () => {
      if (stopped) return;
      try {
        const res = await fetch(BACKEND_GRAPHQL_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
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
          if (status === "failed") {
            stopped = true;
            clearInterval(interval);
            setIsModal4Open(false);
            message.error(trackingRes.message || "Xác thực thất bại");
            setIsModal3Open(true); // Quay lại nhập mật khẩu
          } else if (status === "verified") {
            stopped = true;
            clearInterval(interval);
            setIsModal4Open(false);

            // Add real account to table
            const newAccount: Account = {
              key: Date.now().toString(),
              name: `Tiktok_Ad_Advanced_(${username || "tiktok_seller"})`,
              platform: "tiktok",
              connectionType: "advanced",
              status: "Đang hoạt động",
              duration: "Vô thời hạn",
              connectedAt: new Date().toLocaleString("vi-VN", {
                day: "2-digit",
                month: "2-digit",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit"
              }),
              connectedAccount: username || "tiktok_seller",
              businessCenter: "Tiktok Business Center"
            };
            setAccounts((prev) => [newAccount, ...prev]);
            message.success("Xác minh thành công! Tài khoản đã kết nối.");

            // Reset
            setUsername("");
            setPassword("");
            setTrackingId("");
          }
        }
      } catch (err) {
        console.error("Polling error:", err);
      }
    }, 3000);

    return () => {
      stopped = true;
      clearInterval(interval);
    };
  }, [trackingId, username]);

  // Handle account disconnection
  const handleDisconnect = (key: string) => {
    setAccounts((prev) => prev.filter((acc) => acc.key !== key));
    message.success("Đã hủy kết nối tài khoản thành công.");
  };

  // Columns for the table
  const columns = [
    {
      title: "Tên tài khoản",
      dataIndex: "name",
      key: "name",
      render: (text: string, record: Account) => (
        <div className="flex items-center gap-2">
          {record.platform === "shopee" ? <ShopeeLogo /> : <TiktokLogo />}
          <div>
            <div className="font-semibold text-gray-800">{text}</div>
            <div className="text-xs text-gray-400">
              {record.connectionType === "advanced" ? "Kết nối nâng cao" : "Kết nối API"}
            </div>
          </div>
        </div>
      )
    },
    {
      title: "Trạng thái",
      dataIndex: "status",
      key: "status",
      render: (status: string) => (
        <Tag color="success" className="px-2.5 py-0.5 rounded-full font-medium border-0 bg-green-50 text-green-600">
          ● {status}
        </Tag>
      )
    },
    {
      title: "Thời hạn ủy quyền",
      dataIndex: "duration",
      key: "duration",
      render: (text: string) => <span className="text-gray-600">{text}</span>
    },
    {
      title: "Thời gian kết nối",
      dataIndex: "connectedAt",
      key: "connectedAt",
      render: (text: string) => <span className="text-gray-600">{text}</span>
    },
    {
      title: "Tài khoản kết nối",
      dataIndex: "connectedAccount",
      key: "connectedAccount",
      render: (text: string) => <span className="text-gray-600 font-medium">{text}</span>
    },
    {
      title: "Trung tâm doanh nghiệp",
      dataIndex: "businessCenter",
      key: "businessCenter",
      render: (text: string) => <span className="text-gray-500">{text}</span>
    },
    {
      title: "Thao tác",
      key: "action",
      render: (_: any, record: Account) => (
        <Popconfirm
          title="Hủy kết nối tài khoản"
          description="Bạn có chắc chắn muốn hủy kết nối tài khoản quảng cáo này?"
          onConfirm={() => handleDisconnect(record.key)}
          okText="Có"
          cancelText="Không"
          okButtonProps={{ danger: true }}
        >
          <Button
            type="text"
            danger
            icon={<DeleteOutlined />}
            size="small"
            className="hover:bg-red-50"
          >
            Hủy kết nối
          </Button>
        </Popconfirm>
      )
    }
  ];

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-[#F0F2F5] text-gray-800">
      {/* Top Header Navigation */}
      <header className="flex items-center justify-between h-12 px-4 bg-white border-b border-gray-200 z-10">
        <div className="flex items-center">
          <UpSLogo />
          <span className="w-[1px] h-4 bg-gray-300 mx-3" />
          <Breadcrumb
            separator=">"
            className="text-sm font-medium"
            items={[
              { title: <span className="text-gray-500 font-normal">Cài đặt</span> },
              { title: <span className="text-gray-800 font-semibold">Tài khoản quảng cáo</span> }
            ]}
          />
        </div>

        {/* Right side tools */}
        <div className="flex items-center gap-4 text-gray-500">
          <Tooltip title="Quốc gia / Flag">
            <div className="flex items-center justify-center w-6 h-6 rounded-full bg-[#D32F2F] text-[#FFEB3B] text-[10px] cursor-pointer">
              <StarFilled />
            </div>
          </Tooltip>
          <Tooltip title="Thông báo">
            <NotificationOutlined className="text-lg hover:text-gray-800 cursor-pointer" />
          </Tooltip>
          <Tooltip title="Hướng dẫn sử dụng">
            <QuestionCircleOutlined className="text-lg hover:text-gray-800 cursor-pointer" />
          </Tooltip>
          <Tooltip title="Cửa hàng / Kênh bán">
            <ShopOutlined className="text-lg hover:text-gray-800 cursor-pointer" />
          </Tooltip>

          <span className="w-[1px] h-4 bg-gray-200" />

          {/* User profile */}
          <div className="flex items-center gap-2 cursor-pointer select-none group">
            <div className="flex items-center justify-center w-7 h-7 rounded-full bg-gray-300 text-gray-700 font-semibold text-xs transition-colors group-hover:bg-gray-400">
              Đ
            </div>
          </div>
        </div>
      </header>

      {/* Main Body Layout */}
      <div className="flex flex-1 overflow-hidden">

        {/* Primary Sidebar (Very Left) */}
        <aside className="flex flex-col items-center justify-between w-12 py-4 bg-white border-r border-gray-200">
          <div className="flex flex-col items-center gap-6 w-full">
            <div className="p-2 text-gray-400 hover:text-gray-800 cursor-pointer transition-colors">
              <HomeOutlined className="text-lg" />
            </div>
            <div className="p-2 text-gray-400 hover:text-gray-800 cursor-pointer transition-colors">
              <BarChartOutlined className="text-lg" />
            </div>
            <div className="p-2 text-gray-400 hover:text-gray-800 cursor-pointer transition-colors">
              <FileTextOutlined className="text-lg" />
            </div>
            {/* Active module indicated by grid-icon */}
            <div className="p-2 text-[#EE4D2D] bg-red-50 rounded-lg cursor-pointer transition-colors">
              <AppstoreOutlined className="text-lg" />
            </div>
          </div>
          <div className="p-2 text-gray-400 hover:text-gray-800 cursor-pointer transition-colors">
            <SettingOutlined className="text-lg" />
          </div>
        </aside>

        {/* Secondary Sidebar Menu (Collapsible) */}
        <aside
          className={`flex flex-col bg-[#F9FAFB] border-r border-gray-200 transition-all duration-300`}
          style={{ width: sidebarCollapsed ? "0px" : "180px", opacity: sidebarCollapsed ? 0 : 1, overflow: "hidden" }}
        >
          {/* Toggle sidebar button inside layout */}
          <div className="flex items-center justify-between p-3 border-b border-gray-100">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">CÀI ĐẶT</span>
            <Button
              type="text"
              size="small"
              icon={sidebarCollapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="text-gray-400 hover:text-gray-600"
            />
          </div>
          <nav className="flex flex-col p-2 gap-1">
            <div className="px-3 py-2 text-sm font-medium text-gray-600 rounded-md hover:bg-gray-100 cursor-pointer transition-colors">
              Kênh bán
            </div>
            <div className="px-3 py-2 text-sm font-medium text-gray-600 rounded-md hover:bg-gray-100 cursor-pointer transition-colors">
              Quảng cáo
            </div>
            <div className="px-3 py-2 text-sm font-bold text-[#EE4D2D] bg-[#FFF2F0] rounded-md cursor-pointer transition-colors">
              Seller
            </div>
            <div className="px-3 py-2 text-sm font-medium text-gray-600 rounded-md hover:bg-gray-100 cursor-pointer transition-colors">
              Đối tác
            </div>
          </nav>
        </aside>

        {/* Work Area Content */}
        <main className="flex-1 p-5 overflow-y-auto flex flex-col gap-4">

          {/* Table Container Card */}
          <div className="flex flex-col flex-1 bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            {/* Header section with button */}
            <div className="flex items-center justify-between p-4 border-b border-gray-100 bg-white">
              <span className="text-base font-semibold text-gray-800">Danh sách tài khoản kết nối</span>
              <Button
                type="primary"
                onClick={handleOpenAddModal}
                className="!bg-[#FD562A] hover:!bg-[#ff5c3c] border-0 h-9 rounded-md font-medium text-sm flex items-center gap-1.5 shadow-sm"
              >
                <PlusOutlined /> Thêm tài khoản
              </Button>
            </div>

            {/* Custom styled Table */}
            <div className="flex-1 overflow-auto">
              <Table
                columns={columns}
                dataSource={accounts}
                loading={loading}
                pagination={false}
                locale={{
                  emptyText: (
                    <div className="py-20 flex flex-col items-center justify-center text-gray-400">
                      <div className="mb-2 text-lg font-medium text-gray-300">Chưa có dữ liệu</div>
                      <p className="text-sm text-gray-400 max-w-sm text-center">
                        Nhấp vào nút "Thêm tài khoản" ở trên để bắt đầu kết nối tài khoản của bạn.
                      </p>
                    </div>
                  )
                }}
                className="custom-table"
                rowClassName="hover:bg-gray-50/50"
              />
            </div>
          </div>
        </main>
      </div>

      {/* MODAL 1: Platform Selection ("Vui lòng chọn sàn bạn muốn kết nối") */}
      <Modal
        open={isModal1Open}
        onCancel={() => setIsModal1Open(false)}
        footer={null}
        closable={false}
        centered
        width={480}
        className="antd-custom-modal"
      >
        <div className="flex flex-col items-center text-center py-2">
          <h2 className="text-base font-bold text-gray-800 mb-6">
            Vui lòng chọn sàn bạn muốn kết nối
          </h2>

          {/* Platforms Row */}
          <div className="flex items-center justify-center gap-8 mb-8">
            {/* Shopee Platform */}
            <label
              onClick={() => setSelectedPlatform("shopee")}
              className={`flex items-center gap-2.5 px-4 py-2.5 rounded-lg cursor-pointer transition-all duration-200 select-none ${selectedPlatform === "shopee"
                ? "bg-[#FFF2F0]"
                : "hover:bg-gray-50 bg-white"
                }`}
            >
              {/* Custom styled Radio Dot */}
              <div
                className={`w-4 h-4 rounded-full border flex items-center justify-center transition-colors ${selectedPlatform === "shopee"
                  ? "border-[#EE4D2D] bg-white"
                  : "border-gray-400 bg-white"
                  }`}
              >
                {selectedPlatform === "shopee" && (
                  <div className="w-2.5 h-2.5 rounded-full bg-[#EE4D2D]" />
                )}
              </div>
              <ShopeeLogo />
              <span className="font-semibold text-sm text-gray-700">Shopee</span>
            </label>

            {/* Tiktok Platform */}
            <label
              onClick={() => setSelectedPlatform("tiktok")}
              className={`flex items-center gap-2.5 px-4 py-2.5 rounded-lg cursor-pointer transition-all duration-200 select-none ${selectedPlatform === "tiktok"
                ? "bg-gray-50"
                : "hover:bg-gray-50 bg-white"
                }`}
            >
              {/* Custom styled Radio Dot */}
              <div
                className={`w-4 h-4 rounded-full border flex items-center justify-center transition-colors ${selectedPlatform === "tiktok"
                  ? "border-black bg-white"
                  : "border-gray-400 bg-white"
                  }`}
              >
                {selectedPlatform === "tiktok" && (
                  <div className="w-2.5 h-2.5 rounded-full bg-black" />
                )}
              </div>
              <TiktokLogo />
              <span className="font-semibold text-sm text-gray-700">Tiktok</span>
            </label>
          </div>

          {/* Footer Buttons */}
          <div className="flex items-center justify-center gap-3 w-full">
            <Button
              onClick={() => setIsModal1Open(false)}
              className="px-6 h-9 rounded-md border-0 bg-[#E2E8F0] hover:bg-[#CBD5E1] text-[#475569] font-medium text-sm transition-colors"
            >
              Huỷ
            </Button>
            <Button
              type="primary"
              onClick={handleModal1Next}
              className="px-6 h-9 rounded-md border-0 !bg-[#FD562A] hover:!bg-[#ff5c3c] text-white font-medium text-sm transition-colors shadow-sm"
            >
              Thêm
            </Button>
          </div>
        </div>
      </Modal>

      {/* MODAL 2: Connection Type Selection ("Kết nối tài khoản Shopee/Tiktok") */}
      <Modal
        open={isModal2Open}
        onCancel={() => setIsModal2Open(false)}
        footer={null}
        closable={true}
        closeIcon={<CloseOutlined className="text-gray-400 hover:text-gray-600" />}
        centered
        width={500}
        className="antd-custom-modal"
      >
        <div className="flex flex-col text-left py-1">
          <h2 className="text-lg font-bold text-gray-800 mb-1">
            Kết nối tài khoản {selectedPlatform === "shopee" ? "Shopee" : "Tiktok"}
          </h2>
          <p className="text-xs text-gray-500 mb-5 leading-relaxed">
            Kết nối đầy đủ cả 2 loại để sử dụng toàn bộ tính năng quản lý {selectedPlatform === "shopee" ? "Shopee" : "Tiktok"}
          </p>

          <div className="flex flex-col gap-4 mb-6">
            {/* API Option Card */}
            <div
              onClick={() => setSelectedConnectionType("api")}
              className={`flex items-start gap-3.5 p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 ${selectedConnectionType === "api"
                ? (selectedPlatform === "shopee" ? "border-[#FD562A] bg-[#FFF2F0]" : "border-[#FD562A] bg-zinc-50")
                : "border-gray-200 hover:border-gray-300 bg-white"
                }`}
            >
              {/* Radio Indicator */}
              <div
                className={`w-4 h-4 rounded-full border flex items-center justify-center mt-1.5 transition-colors shrink-0 ${selectedConnectionType === "api"
                  ? "border-[#FD562A]"
                  : "border-gray-300"
                  }`}
              >
                {selectedConnectionType === "api" && (
                  <div className="w-2.5 h-2.5 rounded-full bg-[#FD562A]" />
                )}
              </div>

              {/* Info Details */}
              <div className="flex-1">
                <div className="flex items-center gap-1.5 mb-1">
                  <span className="font-bold text-sm text-gray-800">Kết nối API</span>
                  <Tooltip title={selectedPlatform === "shopee" ? "Phương thức kết nối tiêu chuẩn đồng bộ qua API chính thức" : "Đồng bộ trực tiếp qua TikTok Ads API để theo dõi chuyển đổi chi tiết"}>
                    <InfoCircleOutlined className="text-gray-400 text-xs hover:text-gray-600 cursor-pointer" />
                  </Tooltip>
                </div>
                <p className="text-xs text-gray-500 leading-relaxed font-normal">
                  Phù hợp nếu bạn muốn theo dõi chỉ số của seller
                </p>
              </div>
            </div>

            {/* Advanced Option Card */}
            <div
              onClick={() => setSelectedConnectionType("advanced")}
              className={`flex items-start gap-3.5 p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 ${selectedConnectionType === "advanced"
                ? (selectedPlatform === "shopee" ? "border-[#FD562A] bg-[#FFF2F0]" : "border-[#FD562A] bg-zinc-50")
                : "border-gray-200 hover:border-gray-300 bg-white"
                }`}
            >
              {/* Radio Indicator */}
              <div
                className={`w-4 h-4 rounded-full border flex items-center justify-center mt-1.5 transition-colors shrink-0 ${selectedConnectionType === "advanced"
                  ? "border-[#FD562A]"
                  : "border-gray-300"
                  }`}
              >
                {selectedConnectionType === "advanced" && (
                  <div className="w-2.5 h-2.5 rounded-full bg-[#FD562A]" />
                )}
              </div>

              {/* Info Details */}
              <div className="flex-1">
                <div className="flex items-center gap-1.5 mb-1">
                  <span className="font-bold text-sm text-gray-800">Kết nối nâng cao</span>
                  <Tooltip title={selectedPlatform === "shopee" ? "Phương thức kết nối mở rộng bổ sung chỉ số thương hiệu và livestream" : "Kết nối TikTok Shop Ads & Báo cáo nâng cao qua TikTok Business Center"}>
                    <InfoCircleOutlined className="text-gray-400 text-xs hover:text-gray-600 cursor-pointer" />
                  </Tooltip>
                </div>
                <p className="text-xs text-gray-500 leading-relaxed font-normal">
                  {selectedPlatform === "shopee"
                    ? "Phù hợp nếu bạn muốn theo dõi chỉ số các dịch vụ còn lại (Tăng nhận diện thương hiệu Trang chủ, Dịch vụ hiển thị Livestream) và thao tác với tất cả chiến dịch trên UpS"
                    : "Phù hợp nếu bạn muốn theo dõi chỉ số các dịch vụ nâng cao (Báo cáo Livestream nâng cao, TikTok Shop Ads) và thao tác với tất cả chiến dịch trên UpS"
                  }
                </p>
              </div>
            </div>
          </div>

          {/* Footer Buttons */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <Button
              onClick={() => {
                setIsModal2Open(false);
                setIsModal1Open(true); // Return to step 1
              }}
              className="px-5 h-9 rounded-md border-0 bg-[#E2E8F0] hover:bg-[#CBD5E1] text-[#475569] font-medium text-sm transition-colors"
            >
              Huỷ
            </Button>
            <Button
              type="primary"
              onClick={handleModal2Next}
              className="px-5 h-9 rounded-md border-0 text-white font-medium text-sm transition-colors shadow-sm !bg-[#FD562A] hover:!bg-[#ff5c3c]"
            >
              Tiếp tục
            </Button>
          </div>
        </div>
      </Modal>

      {/* MODAL 3: Login Popup ("Đăng nhập") */}
      <Modal
        open={isModal3Open}
        onCancel={() => setIsModal3Open(false)}
        footer={null}
        closable={false}
        centered
        width={420}
        className="antd-custom-modal"
      >
        <div className="flex flex-col py-1">
          {/* Custom Header with Back and Close */}
          <div className="flex items-center justify-between mb-8 relative">
            <Button
              type="text"
              icon={<LeftOutlined className="text-gray-400 hover:text-gray-700 text-base" />}
              onClick={() => {
                setIsModal3Open(false);
                setIsModal2Open(true);
              }}
              className="p-0 flex items-center justify-center hover:bg-transparent"
            />
            <span className="text-lg font-bold text-gray-800 absolute left-1/2 -translate-x-1/2 select-none">
              Đăng nhập
            </span>
            <Button
              type="text"
              icon={<CloseOutlined className="text-gray-400 hover:text-gray-700 text-base" />}
              onClick={() => setIsModal3Open(false)}
              className="p-0 flex items-center justify-center hover:bg-transparent"
            />
          </div>

          {/* Form Content */}
          <div className="flex flex-col gap-4">
            <div>
              <label className="text-xs font-semibold text-gray-500 mb-1 block">Tên tài khoản</label>
              <Input
                placeholder="Nhập tên tài khoản"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="h-10 text-sm rounded-md border-gray-200 hover:border-gray-300 focus:border-gray-300"
              />
            </div>
            <Input.Password
              placeholder="Nhập mật khẩu"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-10 text-sm rounded-md border-gray-200 hover:border-gray-300 focus:border-gray-300"
            />

            <Button
              type="primary"
              onClick={handleModal3Submit}
              className="w-full h-11 mt-2 border-0 !bg-[#FD562A] hover:!bg-[#ff5c3c] text-white font-bold text-sm rounded-md uppercase tracking-wider transition-colors shadow-sm"
            >
              Đăng nhập
            </Button>
          </div>
        </div>
      </Modal>

      {/* MODAL 4: CDP Emulator Verification Popup */}
      <Modal
        open={isModal4Open}
        onCancel={() => {
          setIsModal4Open(false);
          setTrackingId("");
        }}
        footer={null}
        closable={true}
        closeIcon={<CloseOutlined className="text-gray-400 hover:text-gray-600" />}
        destroyOnHidden={true}
        centered
        width={800}
        styles={{
          body: { padding: 0 }
        }}
      >
        <div className="flex flex-col text-left">
          {/* Header */}
          <div className="p-4 border-b border-gray-100 bg-white">
            <h3 className="text-base font-bold text-gray-800 flex items-center gap-2">
              <img src="https://cdn-icons-png.magnific.com/512/3116/3116491.png" className="w-5 h-5" alt="Tiktok" />
              Xác thực bảo mật tài khoản TikTok
            </h3>
            <p className="text-xs text-gray-400 mt-1">
              Vui lòng hoàn thành xác minh bảo mật bên dưới để hoàn tất liên kết tài khoản.
            </p>
          </div>

          {/* CDP Screen frame */}
          <div className="p-4 bg-gray-50 flex items-center justify-center h-[520px]">
            {trackingId && (
              <CdpEmulator
                trackingId={trackingId}
                wsEndpoint={BACKEND_WS_URL}
                onSuccess={handleCdpSuccess}
                onFail={handleCdpFail}
              />
            )}
          </div>
        </div>
      </Modal>
    </div>
  );
}
