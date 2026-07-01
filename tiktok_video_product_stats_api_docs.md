# Tài liệu API TikTok Shop: Video Insights (Product, Content & Profile Stats)

Tài liệu chi tiết về các API lấy số liệu phân tích hiệu suất video (Sản phẩm, Nội dung, Nhân khẩu học & Danh sách sản phẩm) thuộc mục Shop Insights của TikTok Seller Center.

---

# PHẦN I: TỔNG GMV VÀ PHÂN TÍCH SẢN PHẨM (Video Product Stats API)

## 1. Thông tin chung về API
*   **HTTP Method:** `POST`
*   **Endpoint:** `https://seller-vn.tiktok.com/api/v2/insights/seller/shop/video/analytics/video/product/stats`

---

## 2. Query Parameters (Tham số URL)
Giữ nguyên chính xác các tham số URL được gửi lên hệ thống:

| Tham số | Giá trị ví dụ | Ý nghĩa |
| :--- | :--- | :--- |
| `locale` | `vi-VN` | Ngôn ngữ địa phương của UI |
| `language` | `vi-VN` | Ngôn ngữ nội dung hiển thị |
| `oec_seller_id` | `7494165999093908632` | ID người bán của hệ thống E-commerce Open Platform (OEC) |
| `seller_id` | `7494165999093908632` | ID người bán trong Seller Center |
| `aid` | `4068` | App ID xác định ứng dụng khách truy cập của TikTok |
| `app_name` | `i18n_ecom_shop` | Tên ứng dụng (E-commerce Shop toàn cầu) |
| `fp` | `verify_mqsvg3h2_paVKC04C_Wsw6_4fc9_Bm3a_m1v9v5lubxT6` | Thiết bị/Browser Fingerprint dùng cho bảo mật chống spam |
| `device_platform` | `web` | Nền tảng thiết bị gọi API |
| `cookie_enabled` | `true` | Trạng thái trình duyệt có bật cookie hay không |
| `screen_width` | `1920` | Chiều rộng màn hình thiết bị khách |
| `screen_height` | `1080` | Chiều cao màn hình thiết bị khách |
| `browser_language` | `en-US` | Ngôn ngữ của trình duyệt |
| `browser_platform` | `Win32` | Hệ điều hành của trình duyệt |
| `browser_name` | `Mozilla` | Tên trình duyệt cơ sở |
| `browser_version` | `5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/149.0.0.0 Safari/537.36` | User Agent của trình duyệt |
| `browser_online` | `true` | Trạng thái trực tuyến của trình duyệt |
| `timezone_name` | `Asia/Ho_Chi_Minh` | Múi giờ của client gọi API |
| `use_content_type_definition` | `1` | Sử dụng định nghĩa Content-Type tùy biến |
| `msToken` | `OKfmxDgLfGc8CAvgLaMrPzuHV2W7jZZ3gQaVLVeURNHWaGF_Sd1Mcq8I1ZrGr4d8VNr-Pv_qDRYBV6qULr3OEoLpnIWU74OEv9eEQxm9qCgdIkV06E_Jhe6_0D-svNtLmChOhKIS` | Token phiên đăng nhập sinh ra bởi trình duyệt |
| `X-Bogus` | `DFSzswjLudx-baMJCRiN-u6-559b` | Token chữ ký bảo mật chặn spam của TikTok |
| `X-Gnarly` | *Chuỗi mã hóa dài* | Token chữ ký xác thực phiên bản nâng cao |
| `X-Tts-Oec-Bsid` | *Chuỗi định danh phiên làm việc* | ID session E-commerce của Seller |

---

## 3. Request Payload (Body gửi lên)
API nhận dữ liệu dưới dạng JSON:

```json
{
  "request": {
    "params": [
      {
        "time_descriptor": {
          "start": "2026-06-23",
          "end": "2026-06-24",
          "timezone_offset": 25200,
          "scenario": 7,
          "granularity": "1D",
          "with_previous_period": true
        },
        "filter": {
          "item_id": "7601511080346651911"
        },
        "stats_types": [1, 2, 3, 20, 21, 30, 31, 32, 33, 50]
      },
      {
        "time_descriptor": {
          "start": "2026-06-23",
          "end": "2026-06-24",
          "timezone_offset": 25200,
          "scenario": 7,
          "granularity": "1D",
          "with_previous_period": false
        },
        "filter": {
          "item_id": "7601511080346651911"
        },
        "stats_types": [1, 2, 3, 20, 21, 30, 31, 32, 33, 50]
      }
    ]
  }
}
```

### Chi tiết các trường trong Request:
*   `time_descriptor`: Mô tả khung thời gian truy vấn dữ liệu.
    *   `start` / `end`: Ngày bắt đầu và ngày kết thúc truy vấn (định dạng `YYYY-MM-DD`).
    *   `timezone_offset`: Múi giờ của truy vấn tính theo giây (ví dụ: `25200` giây tương đương múi giờ UTC+7).
    *   `scenario`: Kịch bản phân tích (giá trị mặc định `7` cho phân tích video).
    *   `granularity`: Độ chia nhỏ dữ liệu thời gian (`1D` = 1 ngày).
    *   `with_previous_period`: Lấy thêm dữ liệu của chu kỳ trước đó để so sánh (nếu là `true`, kết quả trả về sẽ có thêm khoảng thời gian so sánh, ở ví dụ trên bắt đầu từ ngày `2026-06-22`).
*   `filter.item_id`: ID của Video cần lấy báo cáo thống kê sản phẩm (ở đây là `"7601511080346651911"`).
*   `stats_types`: Các chỉ số phân tích cần lấy về (mảng số nguyên định nghĩa loại metric cần xuất).

---

## 4. Response Data (Kết quả trả về)

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "segments": [
      {
        "time_descriptor": {
          "start": "2026-06-22T00:00:00",
          "end": "2026-06-24T00:00:00",
          "timezone_offset": 25200,
          "granularity": "1D",
          "scenario": 7
        },
        "timed_stats": [
          {
            "start": "2026-06-22T00:00:00",
            "end": "2026-06-23T00:00:00",
            "stats": {
              "shop_id": "7494165999093908632",
              "item_id": "7601511080346651911",
              "product_id": "0",
              "product_revenue": {
                "amount_formatted": "141.000₫",
                "amount_delimited": "141.000",
                "amount": "141000",
                "currency_code": "VND",
                "currency_symbol": "₫",
                "amount_kmb_formatted": "141K ₫"
              },
              "product_rpm": {
                "amount_formatted": "1.438.776₫",
                "amount_delimited": "1.438.776",
                "amount": "1438776",
                "currency_code": "VND",
                "currency_symbol": "₫",
                "amount_kmb_formatted": "1,4Tr ₫"
              },
              "product_buyer_cnt": 1,
              "product_sales_cnt": 1,
              "product_view_cnt": 105,
              "product_click_cnt": 8,
              "product_ctr": "0.0816"
            }
          },
          {
            "start": "2026-06-23T00:00:00",
            "end": "2026-06-24T00:00:00",
            "stats": {
              "shop_id": "7494165999093908632",
              "item_id": "7601511080346651911",
              "product_id": "0",
              "product_revenue": {
                "amount_formatted": "675.359₫",
                "amount_delimited": "675.359",
                "amount": "675359",
                "currency_code": "VND",
                "currency_symbol": "₫",
                "amount_kmb_formatted": "675,4K ₫"
              },
              "product_rpm": {
                "amount_formatted": "8.236.085₫",
                "amount_delimited": "8.236.085",
                "amount": "8236085",
                "currency_code": "VND",
                "currency_symbol": "₫",
                "amount_kmb_formatted": "8,2Tr ₫"
              },
              "product_buyer_cnt": 1,
              "product_sales_cnt": 3,
              "product_view_cnt": 88,
              "product_click_cnt": 13,
              "product_ctr": "0.1585"
            }
          }
        ]
      },
      {
        "time_descriptor": {
          "start": "2026-06-23T00:00:00",
          "end": "2026-06-24T00:00:00",
          "timezone_offset": 25200,
          "granularity": "1D",
          "scenario": 7
        },
        "timed_stats": [
          {
            "start": "2026-06-23T00:00:00",
            "end": "2026-06-24T00:00:00",
            "stats": {
              "shop_id": "7494165999093908632",
              "item_id": "7601511080346651911",
              "product_id": "0",
              "product_revenue": {
                "amount_formatted": "675.359₫",
                "amount_delimited": "675.359",
                "amount": "675359",
                "currency_code": "VND",
                "currency_symbol": "₫",
                "amount_kmb_formatted": "675,4K ₫"
              },
              "product_rpm": {
                "amount_formatted": "8.236.085₫",
                "amount_delimited": "8.236.085",
                "amount": "8236085",
                "currency_code": "VND",
                "currency_symbol": "₫",
                "amount_kmb_formatted": "8,2Tr ₫"
              },
              "product_buyer_cnt": 1,
              "product_sales_cnt": 3,
              "product_view_cnt": 88,
              "product_click_cnt": 13,
              "product_ctr": "0.1585"
            }
          }
        ]
      }
    ]
  }
}
```

---

## 5. Giải thích chi tiết các trường trong Response (Chỉ số GMV & Tương tác)
Dưới đây là mô tả chi tiết các chỉ số thống kê hiệu suất video (`stats`):

| Tên trường (Key) | Kiểu dữ liệu | Ý nghĩa chi tiết |
| :--- | :--- | :--- |
| `shop_id` | `string` | ID của cửa hàng (ví dụ: `"7494165999093908632"`) |
| `item_id` | `string` | ID của Video (ví dụ: `"7601511080346651911"`) |
| `product_id` | `string` | ID sản phẩm liên kết (bằng `"0"` biểu thị tổng gộp tất cả sản phẩm trong video đó) |
| `product_revenue` | `object` | **Tổng doanh thu bán sản phẩm (Tổng GMV) phát sinh từ video** |
| `product_revenue.amount` | `string` | Giá trị doanh thu thô dạng số nguyên không có định dạng (đơn vị tiền tệ chuẩn, ví dụ: `"675359"` VND = 675.359 VNĐ) |
| `product_revenue.amount_formatted` | `string` | Doanh thu định dạng địa phương đầy đủ (ví dụ: `"675.359₫"`) |
| `product_revenue.amount_delimited` | `string` | Doanh thu định dạng ngăn cách hàng nghìn (ví dụ: `"675.359"`) |
| `product_revenue.amount_kmb_formatted` | `string` | Doanh thu rút gọn hiển thị K, M, B (ví dụ: `"675,4K ₫"`) |
| `product_rpm` | `object` | **Doanh thu trên mỗi 1000 lượt xem video (Revenue Per Mille)** |
| `product_rpm.amount` | `string` | Giá trị RPM thô (ví dụ: `"8236085"` VND = 8.236.085 VNĐ trên 1000 view) |
| `product_buyer_cnt` | `integer` | **Tổng số lượng khách hàng mua hàng thực tế (Unique Buyers)** |
| `product_sales_cnt` | `integer` | **Tổng số lượng sản phẩm bán ra thành công (Units Sold)** |
| `product_view_cnt` | `integer` | **Tổng số lượt xem video tích lũy trong ngày (Video Views)** |
| `product_click_cnt` | `integer` | **Tổng số lượt bấm vào thẻ liên kết sản phẩm trong video (Product Link Clicks)** |
| `product_ctr` | `string` | **Tỷ lệ nhấp chuột vào sản phẩm trên lượt xem (Click-Through Rate)** (ví dụ: `"0.1585"` = 15.85%) |

---

## 6. Cấu hình Ánh xạ Cơ sở Dữ liệu (DB Schema Mapping)
Dưới đây là bảng ánh xạ chi tiết các trường dữ liệu cần lưu trữ từ phản hồi API vào thực thể `ReportLiveKocDaily` trong cơ sở dữ liệu:

| API Key (TikTok Response) | DB Column | Kiểu dữ liệu DB | Hàm chuyển đổi (Persist Logic) | Ghi chú |
| :--- | :--- | :--- | :--- | :--- |
| `product_revenue.amount_formatted` | `revenue_amount_formatted` | `varchar` (nullable) | Gán chuỗi trực tiếp (`item.revenue_amount_formatted \|\| null`) | Định dạng đầy đủ (ví dụ: `"675.359₫"`) |
| `product_rpm.amount` | `product_rpm` | `decimal` (nullable) | `Number(item.product_rpm)` | Doanh thu trên mỗi 1000 view |
| `product_buyer_cnt` | `buyers_cnt` | `decimal` (nullable) | `Number(item.buyers_cnt)` | Số lượng người mua duy nhất |
| `product_sales_cnt` | `items_sold_cnt` | `decimal` (nullable) | `Number(item.items_sold_cnt)` | Số lượng sản phẩm đã bán |
| `product_ctr` | `local_ctr_rate` | `decimal` (nullable) | `Number(item.local_ctr_rate) * 100` | Click-Through Rate tỉ lệ % (ví dụ: `15.85`) |
| `product_click_cnt` | `product_clicks_cnt` | `decimal` (nullable) | `Number(item.product_clicks_cnt)` | Lượt nhấp vào liên kết sản phẩm |
| `product_view_cnt` | `product_views_cnt` | `decimal` (nullable) | `Number(item.product_views_cnt)` | Lượt xem video |

---

# PHẦN II: TRÌNH PHÂN TÍCH NỘI DUNG (Video Content Stats API)

## 1. Thông tin chung về API
*   **HTTP Method:** `POST`
*   **Endpoint:** `https://seller-vn.tiktok.com/api/v2/insights/seller/shop/video/analytics/video/content/stats`

---

## 2. Query Parameters (Tham số URL)
Giữ nguyên chính xác các tham số URL được gửi lên hệ thống:

| Tham số | Giá trị ví dụ | Ý nghĩa |
| :--- | :--- | :--- |
| `locale` | `vi-VN` | Ngôn ngữ địa phương của UI |
| `language` | `vi-VN` | Ngôn ngữ nội dung hiển thị |
| `oec_seller_id` | `7494165999093908632` | ID người bán của hệ thống E-commerce Open Platform (OEC) |
| `seller_id` | `7494165999093908632` | ID người bán trong Seller Center |
| `aid` | `4068` | App ID xác định ứng dụng khách truy cập của TikTok |
| `app_name` | `i18n_ecom_shop` | Tên ứng dụng (E-commerce Shop toàn cầu) |
| `fp` | `verify_mqsvg3h2_paVKC04C_Wsw6_4fc9_Bm3a_m1v9v5lubxT6` | Thiết bị/Browser Fingerprint dùng cho bảo mật chống spam |
| `device_platform` | `web` | Nền tảng thiết bị gọi API |
| `cookie_enabled` | `true` | Trạng thái trình duyệt có bật cookie hay không |
| `screen_width` | `1920` | Chiều rộng màn hình thiết bị khách |
| `screen_height` | `1080` | Chiều cao màn hình thiết bị khách |
| `browser_language` | `en-US` | Ngôn ngữ của trình duyệt |
| `browser_platform` | `Win32` | Hệ điều hành của trình duyệt |
| `browser_name` | `Mozilla` | Tên trình duyệt cơ sở |
| `browser_version` | `5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/149.0.0.0 Safari/537.36` | User Agent của trình duyệt |
| `browser_online` | `true` | Trạng thái trực tuyến của trình duyệt |
| `timezone_name` | `Asia/Ho_Chi_Minh` | Múi giờ của client gọi API |
| `use_content_type_definition` | `1` | Sử dụng định nghĩa Content-Type tùy biến |
| `msToken` | `PXR0l923-wvcLWucBysUdTrXawS3-HGjmkTsrf-mP3aCugF3Z82NEdCXxHJx8FNWAJvUjOj9EgdxAwhtxVia7_WAAXvbs1feEPb5FIgF8DpEYPF5H_FlHdJfuJzIgA==` | Token phiên đăng nhập sinh ra bởi trình duyệt |
| `X-Bogus` | `DFSzswjLaj1sTBMJCRiHHS6-55HI` | Token chữ ký bảo mật chặn spam của TikTok |
| `X-Gnarly` | `MK06pCSBUVfNaHUlEACkFEUy5xNEpt-hYq-mZYoQC9Zrqqd8ws1ohblyvcbnumsXZN6AoMcebg1XHtez6eP52JmjFBqYGevoBN5iXg8unab9ruDWGDYJ3PwrULJG6O5mS7cDDvL6gRYECBdOd10h9VcebJeUruW0NSH/mjztEQZ49zapek42089Mb6xLrAQ-meQ-YouawCO3pb0rCluAanlCq9o38my7BcDZ0bpOvqBFm7TEp77kQcChvAGBzalDlXRu-JfTI-PH` | Token chữ ký xác thực phiên bản nâng cao |
| `X-Tts-Oec-Bsid` | `9a8c00004e20271000000fe44e200000019efd1dea3400000029d4eee8a7d049a3f92c7d0b4e8165a2a2a3a2a3a3a2a3392f3c6c40e54a3811651195660af39911aa28053f8c4e245600d67f216594860861c380f1f905da840b928b044db6af7fdbb75b000003fdb986e6cb07004b010101006f78f2f6080c2e2b18d5f5fa0b045c89de7f42fdf5da440be574a5312fc2e265559fcb5e60caeaf9e041be9a240d82180d5b1d71db2b2ab27c5ff87a00b42a8c6e255631079a7c` | ID session E-commerce của Seller |

---

## 3. Request Payload (Body gửi lên)
API nhận dữ liệu dưới dạng JSON:

```json
{
  "request": {
    "params": [
      {
        "time_descriptor": {
          "start": "2026-06-17",
          "end": "2026-06-18",
          "timezone_offset": 25200,
          "scenario": 7,
          "granularity": "1D",
          "with_previous_period": true
        },
        "filter": {
          "item_id": "7601511080346651911"
        },
        "stats_types": [10, 11, 12, 13, 14, 100]
      },
      {
        "time_descriptor": {
          "start": "2026-06-17",
          "end": "2026-06-18",
          "timezone_offset": 25200,
          "scenario": 7,
          "granularity": "1D",
          "with_previous_period": false
        },
        "filter": {
          "item_id": "7601511080346651911"
        },
        "stats_types": [10, 11, 12, 13, 14, 100]
      }
    ]
  }
}
```

### Chi tiết các trường trong Request:
*   `time_descriptor`: Mô tả khung thời gian truy vấn dữ liệu.
    *   `start` / `end`: Ngày bắt đầu và ngày kết thúc truy vấn (định dạng `YYYY-MM-DD`).
    *   `timezone_offset`: Múi giờ của truy vấn tính theo giây (ví dụ: `25200` giây tương đương múi giờ UTC+7).
    *   `scenario`: Kịch bản phân tích (giá trị mặc định `7` cho phân tích video).
    *   `granularity`: Độ chia nhỏ dữ liệu thời gian (`1D` = 1 ngày).
    *   `with_previous_period`: Lấy thêm dữ liệu của chu kỳ trước đó để so sánh (nếu là `true`, kết quả trả về sẽ có thêm khoảng thời gian so sánh, ở ví dụ trên bắt đầu từ ngày `2026-06-16`).
*   `filter.item_id`: ID của Video cần lấy báo cáo phân tích nội dung (ở đây là `"7601511080346651911"`).
*   `stats_types`: Các chỉ số phân tích cần lấy về (mảng số nguyên định nghĩa loại metric cần xuất, ở đây là `[10, 11, 12, 13, 14, 100]`).

---

## 4. Response Data (Kết quả trả về)

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "segments": [
      {
        "time_descriptor": {
          "start": "2026-06-16T00:00:00",
          "end": "2026-06-18T00:00:00",
          "timezone_offset": 25200,
          "granularity": "1D",
          "scenario": 7
        },
        "filter": {
          "item_id": "7601511080346651911"
        },
        "timed_stats": [
          {
            "start": "2026-06-16T00:00:00",
            "end": "2026-06-17T00:00:00",
            "stats": {
              "video_view_cnt": 36,
              "new_follower_cnt": 0,
              "share_cnt": 0,
              "comment_cnt": 0,
              "like_cnt": 0,
              "video_boost_status": 0
            }
          },
          {
            "start": "2026-06-17T00:00:00",
            "end": "2026-06-18T00:00:00",
            "stats": {
              "video_view_cnt": 14,
              "new_follower_cnt": 0,
              "share_cnt": 0,
              "comment_cnt": 0,
              "like_cnt": 0,
              "video_boost_status": 0
            }
          }
        ]
      },
      {
        "time_descriptor": {
          "start": "2026-06-17T00:00:00",
          "end": "2026-06-18T00:00:00",
          "timezone_offset": 25200,
          "granularity": "1D",
          "scenario": 7
        },
        "filter": {
          "item_id": "7601511080346651911"
        },
        "timed_stats": [
          {
            "start": "2026-06-17T00:00:00",
            "end": "2026-06-18T00:00:00",
            "stats": {
              "video_view_cnt": 14,
              "new_follower_cnt": 0,
              "share_cnt": 0,
              "comment_cnt": 0,
              "like_cnt": 0,
              "video_boost_status": 0
            }
          }
        ]
      }
    ]
  }
}
```

---

## 5. Giải thích chi tiết các trường trong Response (Chỉ số Tương tác nội dung)
Dưới đây là mô tả chi tiết các chỉ số thống kê tương tác nội dung của video (`stats`):

| Tên trường (Key) | Kiểu dữ liệu | Ý nghĩa chi tiết |
| :--- | :--- | :--- |
| `video_view_cnt` | `integer` | **Tổng số lượt xem video tích lũy trong ngày (Video Views)** |
| `new_follower_cnt` | `integer` | **Số lượng follower mới có được trực tiếp từ video** |
| `share_cnt` | `integer` | **Số lượt chia sẻ video** |
| `comment_cnt` | `integer` | **Số lượt bình luận dưới video** |
| `like_cnt` | `integer` | **Số lượt thích video** |
| `video_boost_status` | `integer` | Trạng thái quảng cáo/boost của video |

---

## 6. Cấu hình Ánh xạ Cơ sở Dữ liệu (DB Schema Mapping)
Dưới đây là bảng ánh xạ chi tiết các trường dữ liệu tương tác nội dung cần lưu trữ từ phản hồi API vào thực thể `ReportLiveKocDaily` trong cơ sở dữ liệu:

| API Key (TikTok Response) | DB Column | Kiểu dữ liệu DB | Hàm chuyển đổi (Persist Logic) | Ghi chú |
| :--- | :--- | :--- | :--- | :--- |
| `video_view_cnt` | `local_viewers_cnt` | `decimal` (nullable) | `Number(item.video_view_cnt)` | Số lượng lượt xem video |
| `new_follower_cnt` | `local_new_followers_cnt` | `decimal` (nullable) | `Number(item.new_follower_cnt)` | Số lượng người theo dõi mới từ video |
| `share_cnt` | `local_shares_cnt` | `decimal` (nullable) | `Number(item.share_cnt)` | Số lượng lượt chia sẻ video |
| `comment_cnt` | `local_comments_cnt` | `decimal` (nullable) | `Number(item.comment_cnt)` | Số lượng bình luận trên video |
| `like_cnt` | `local_likes_cnt` | `decimal` (nullable) | `Number(item.like_cnt)` | Số lượng lượt thích video |

---

# PHẦN III: NHÂN KHẨU HỌC NỘI DUNG (Video Profile Stats API)

## 1. Thông tin chung về API
*   **HTTP Method:** `POST`
*   **Endpoint:** `https://seller-vn.tiktok.com/api/v2/insights/seller/shop/video/analytics/video/profile/stats`

---

## 2. Query Parameters (Tham số URL)
Giữ nguyên chính xác các tham số URL được gửi lên hệ thống:

| Tham số | Giá trị ví dụ | Ý nghĩa |
| :--- | :--- | :--- |
| `locale` | `vi-VN` | Ngôn ngữ địa phương của UI |
| `language` | `vi-VN` | Ngôn ngữ nội dung hiển thị |
| `oec_seller_id` | `7494165999093908632` | ID người bán của hệ thống E-commerce Open Platform (OEC) |
| `seller_id` | `7494165999093908632` | ID người bán trong Seller Center |
| `aid` | `4068` | App ID xác định ứng dụng khách truy cập của TikTok |
| `app_name` | `i18n_ecom_shop` | Tên ứng dụng (E-commerce Shop toàn cầu) |
| `fp` | `verify_mqt5blk7_b3Mjio0w_f2Zi_4kqa_9gfs_LezPzKEuUgqP` | Thiết bị/Browser Fingerprint dùng cho bảo mật chống spam |
| `device_platform` | `web` | Nền tảng thiết bị gọi API |
| `cookie_enabled` | `true` | Trạng thái trình duyệt có bật cookie hay không |
| `screen_width` | `1920` | Chiều rộng màn hình thiết bị khách |
| `screen_height` | `1080` | Chiều cao màn hình thiết bị khách |
| `browser_language` | `en-US` | Ngôn ngữ của trình duyệt |
| `browser_platform` | `Win32` | Hệ điều hành của trình duyệt |
| `browser_name` | `Mozilla` | Tên trình duyệt cơ sở |
| `browser_version` | `5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/149.0.0.0 Safari/537.36` | User Agent của trình duyệt |
| `browser_online` | `true` | Trạng thái trực tuyến của trình duyệt |
| `timezone_name` | `Asia/Ho_Chi_Minh` | Múi giờ của client gọi API |
| `use_content_type_definition` | `1` | Sử dụng định nghĩa Content-Type tùy biến |
| `msToken` | `iLNbX5nMf96IOQu88wltec2MIWZAOv5imX0WauxkuzYMi0WZpFALdovOM4sr3W8_qp3GrQgFaQs9nlfcXobZsxsk3XOzL21aLHr1iJSLF50VR1DGujhyHavv56-dyg==` | Token phiên đăng nhập sinh ra bởi trình duyệt |
| `X-Bogus` | `DFSzswjLggezkBMJCREwJu6-559-` | Token chữ ký bảo mật chặn spam của TikTok |
| `X-Gnarly` | `MKJelgZa-olQY1qzkaRwZLOs3Ym81etcLuusjlqIUiIMYhsnZCmQMTm4euz3fDaNCk9CDaESxEsx1SGDv37xGikiJR2YqfY8Btme2O4N/gXlZvzZT8OY8W3BibPof7FY8iF6tmJDNiAO2YVsRL-nI2ZQVChP1X12iq8dDIOKukNzcUTbCRR-xnwTDAohiL9EdhI44WFCHKQvrIP--kfTnBw41WJxl/zVD5/QAtE1ER-i9LJ36rEOHv9sAkS0iVezmRrqURaKYhfh` | Token chữ ký xác thực phiên bản nâng cao |
| `X-Tts-Oec-Bsid` | `9a8c00004e20271000000fe44e200000019efda686890000003166e7215d4753a3f92c7d0b4e8165a3a2a3a2a2a3a2a22d0c440c1ee01618a471fbe25c02e7f52b3b4f112c8c8b5bdb255199518b96fe3cff81dcf1f905da840b928b044db6af7fdbb75b000003fd59835ffa07004b010101003a6cd8a396f0bdd707b66d5b98ae52a8f51849e484fc399268cec09d254ec33cea429ff26233ddae755620403919729683566ada3f33313cfcc8c1567189326c4e2863c428092b` | ID session E-commerce của Seller |

---

## 3. Request Payload (Body gửi lên)
API nhận dữ liệu dưới dạng JSON:

```json
{
  "request": {
    "params": [
      {
        "time_descriptor": {
          "start": "2026-06-23",
          "end": "2026-06-24",
          "timezone_offset": 25200,
          "scenario": 7,
          "granularity": "1D",
          "with_previous_period": false
        },
        "filter": {
          "item_id": "7601511080346651911"
        },
        "profile_types": [1, 2]
      }
    ]
  }
}
```

### Chi tiết các trường trong Request:
*   `time_descriptor`: Mô tả khung thời gian truy vấn dữ liệu.
    *   `start` / `end`: Ngày bắt đầu và ngày kết thúc truy vấn (định dạng `YYYY-MM-DD`).
    *   `timezone_offset`: Múi giờ của truy vấn tính theo giây (ví dụ: `25200` giây tương đương múi giờ UTC+7).
    *   `scenario`: Kịch bản phân tích (giá trị mặc định `7` cho phân tích video).
    *   `granularity`: Độ chia nhỏ dữ liệu thời gian (`1D` = 1 ngày).
    *   `with_previous_period`: Lấy thêm dữ liệu của chu kỳ trước đó để so sánh (nếu là `true`, kết quả trả về sẽ có thêm khoảng thời gian so sánh).
*   `filter.item_id`: ID của Video cần lấy báo cáo phân tích nhân khẩu học (ở đây là `"7601511080346651911"`).
*   `profile_types`: Danh sách các phân loại nhân khẩu học cần lấy (`1`: Người xem, `2`: Người theo dõi mới từ video).

---

## 4. Response Data (Kết quả trả về)

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "segments": [
      {
        "time_descriptor": {
          "start": "2026-06-23T00:00:00",
          "end": "2026-06-24T00:00:00",
          "timezone_offset": 25200,
          "granularity": "1D",
          "scenario": 7
        },
        "filter": {
          "item_id": "7601511080346651911"
        },
        "timed_profile": [
          {
            "start": "2026-06-23T00:00:00",
            "end": "2026-06-24T00:00:00",
            "stats": [
              {
                "follower_genders": [
                  {
                    "key": "male",
                    "value": "1.0000"
                  }
                ],
                "follower_ages": [
                  {
                    "key": "35-44",
                    "value": "1.0000"
                  }
                ],
                "follower_regions": [
                  {
                    "key": "VN",
                    "value": "1.0000"
                  }
                ],
                "profile_type": 1
              },
              {
                "follower_genders": [
                  {
                    "key": "female",
                    "value": "0.7213"
                  },
                  {
                    "key": "male",
                    "value": "0.2787"
                  }
                ],
                "follower_ages": [
                  {
                    "key": "18-24",
                    "value": "0.3770"
                  },
                  {
                    "key": "25-34",
                    "value": "0.6066"
                  },
                  {
                    "key": "45-54",
                    "value": "0.0164"
                  }
                ],
                "follower_regions": [
                  {
                    "key": "VN",
                    "value": "1.0000"
                  }
                ],
                "profile_type": 2
              }
            ]
          }
        ]
      }
    ]
  }
}
```

---

## 5. Giải thích chi tiết các trường trong Response (Chỉ số Nhân khẩu học)
Dưới đây là mô tả chi tiết các chỉ số nhân khẩu học (`stats`):

| Tên trường (Key) | Kiểu dữ liệu | Ý nghĩa chi tiết |
| :--- | :--- | :--- |
| `profile_type` | `integer` | Phân loại hồ sơ nhân khẩu học (`1`: Người xem / Video Viewers, `2`: Người theo dõi mới / New Followers) |
| `follower_genders` | `array` | Phân bố giới tính (gồm khóa `male` / `female` và tỉ lệ phân bố) |
| `follower_ages` | `array` | Phân bố độ tuổi (gồm các nhóm tuổi như `18-24`, `25-34`, `35-44`,... và tỉ lệ phân bố) |
| `follower_regions` | `array` | Phân bố vùng miền/quốc gia (ví dụ: `VN` và tỉ lệ phân bố) |

---

## 6. Cấu hình Ánh xạ Cơ sở Dữ liệu (DB Schema Mapping)
Dưới đây là đề xuất ánh xạ lưu trữ dữ liệu nhân khẩu học video vào thực thể `ReportLiveKocDaily` dưới dạng trường `jsonb`:

| API Key (TikTok Response) | DB Column | Kiểu dữ liệu DB | Hàm chuyển đổi (Persist Logic) | Ghi chú |
| :--- | :--- | :--- | :--- | :--- |
| `stats` có `profile_type == 1` | `local_viewer_profile` | `jsonb` (nullable) | `stats_item` (Lưu trực tiếp JSON) | Phân bố nhân khẩu học của Người xem video (Genders, Ages, Regions) |
| `stats` có `profile_type == 2` | `local_follower_profile` | `jsonb` (nullable) | `stats_item` (Lưu trực tiếp JSON) | Phân bố nhân khẩu học của Người theo dõi mới từ video (Genders, Ages, Regions) |

---

# PHẦN IV: DANH SÁCH SẢN PHẨM TRONG VIDEO (Video Product List API)

## 1. Thông tin chung về API
*   **HTTP Method:** `POST`
*   **Endpoint:** `https://seller-vn.tiktok.com/api/v2/insights/seller/shop/video/analytics/video/product/list`

---

## 2. Query Parameters (Tham số URL)
Giữ nguyên chính xác các tham số URL được gửi lên hệ thống:

| Tham số | Giá trị ví dụ | Ý nghĩa |
| :--- | :--- | :--- |
| `locale` | `vi-VN` | Ngôn ngữ địa phương của UI |
| `language` | `vi-VN` | Ngôn ngữ nội dung hiển thị |
| `oec_seller_id` | `7494165999093908632` | ID người bán của hệ thống E-commerce Open Platform (OEC) |
| `seller_id` | `7494165999093908632` | ID người bán trong Seller Center |
| `aid` | `4068` | App ID xác định ứng dụng khách truy cập của TikTok |
| `app_name` | `i18n_ecom_shop` | Tên ứng dụng (E-commerce Shop toàn cầu) |
| `fp` | `verify_mqt5blk7_b3Mjio0w_f2Zi_4kqa_9gfs_LezPzKEuUgqP` | Thiết bị/Browser Fingerprint dùng cho bảo mật chống spam |
| `device_platform` | `web` | Nền tảng thiết bị gọi API |
| `cookie_enabled` | `true` | Trạng thái trình duyệt có bật cookie hay không |
| `screen_width` | `1920` | Chiều rộng màn hình thiết bị khách |
| `screen_height` | `1080` | Chiều cao màn hình thiết bị khách |
| `browser_language` | `en-US` | Ngôn ngữ của trình duyệt |
| `browser_platform` | `Win32` | Hệ điều hành của trình duyệt |
| `browser_name` | `Mozilla` | Tên trình duyệt cơ sở |
| `browser_version` | `5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/149.0.0.0 Safari/537.36` | User Agent của trình duyệt |
| `browser_online` | `true` | Trạng thái trực tuyến của trình duyệt |
| `timezone_name` | `Asia/Ho_Chi_Minh` | Múi giờ của client gọi API |
| `use_content_type_definition` | `1` | Sử dụng định nghĩa Content-Type tùy biến |
| `msToken` | `voc_bJiwg9Fk17fJg3MS5ZqgVqsD-74M9itK_kCLpf3Pkg23b4SxSyDN8Irj-Uk7SDbt_7E6TOagOPWmNBdL2-l2KdJ9ZTdVgPYsmUQmfIPI5ucaDz_9li--Pfozsg==` | Token phiên đăng nhập sinh ra bởi trình duyệt |
| `X-Bogus` | `DFSzswjL-0xlhBMJCREWCu6-55Hb` | Token chữ ký bảo mật chặn spam của TikTok |
| `X-Gnarly` | `MPJhyHBnqX7fnM-gDYx3baCyOOKpvYnmaAUxR4InN44YGROmCCHZO91u/QoW-QS-NrSJXi/ExWdj70zmiywQIXYX53tbHBK/ms8CWtxv8RfzMJ8X3QH72Xl0mipLioXTIeMZjRLmGf5dTzkGOCwfNighY3KDUbMFbbGO3N/tax0h7JFtXQX7LpMYkcm-8of4kVAw98N3oXZEEZMWemk2UjcTAWDExec3bV4fCgD3mHQbnuSAP6lkcg-vsNA7SaNfArWIDr0Yxyij` | Token chữ ký xác thực phiên bản nâng cao |
| `X-Tts-Oec-Bsid` | `9a8c00004e20271000000fe44e200000019efdae079500000045f4e1e47258e1a3f92c7d0b4e8165a3a3a3a3a3a2a2a3260c391895c609a38cb8352688561324fc13f9afe2feae6a214c7bc3adfc2c9b9b5142d7f1f905da840b928b044db6af7fdbb75b000003fd48ea637907004b01010100de67d74c8cea3a503ca5e771ad0baf125a6c76300fd6484e6b57235786c6649eb4a2d28f007393a620b80447fdf52debd35b1bae59781a48fa22dd9a0c0840badfa22d85aaccc2` | ID session E-commerce của Seller |

---

## 3. Request Payload (Body gửi lên)
API nhận dữ liệu dưới dạng JSON:

```json
{
  "request": {
    "params": [
      {
        "time_descriptor": {
          "start": "2026-06-23",
          "end": "2026-06-24",
          "timezone_offset": 25200,
          "scenario": 7,
          "granularity": "1D",
          "with_previous_period": false
        },
        "filter": {
          "item_id": [
            "7601511080346651911"
          ]
        },
        "stats_types": [1]
      }
    ]
  }
}
```

### Chi tiết các trường trong Request:
*   `time_descriptor`: Mô tả khung thời gian truy vấn dữ liệu.
    *   `start` / `end`: Ngày bắt đầu và ngày kết thúc truy vấn (định dạng `YYYY-MM-DD`).
    *   `timezone_offset`: Múi giờ của truy vấn tính theo giây (ví dụ: `25200` giây tương đương múi giờ UTC+7).
    *   `scenario`: Kịch bản phân tích (giá trị mặc định `7` cho phân tích video).
    *   `granularity`: Độ chia nhỏ dữ liệu thời gian (`1D` = 1 ngày).
    *   `with_previous_period`: Lấy thêm dữ liệu của chu kỳ trước đó để so sánh (`false`).
*   `filter.item_id`: Danh sách ID của các Video cần lấy báo cáo danh sách sản phẩm (ví dụ: `["7601511080346651911"]`).
*   `stats_types`: Các chỉ số phân tích cần lấy về (ở đây là `[1]`).

---

## 4. Response Data (Kết quả trả về)

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "segments": [
      {
        "time_descriptor": {
          "start": "2026-06-23T00:00:00",
          "end": "2026-06-24T00:00:00",
          "timezone_offset": 25200,
          "granularity": "1D",
          "scenario": 7
        },
        "filter": {
          "item_id": [
            "7601511080346651911"
          ]
        },
        "timed_lists": [
          {
            "start": "2026-06-23T00:00:00",
            "end": "2026-06-24T00:00:00",
            "videoToProductsMap": {
              "7601511080346651911": {
                "products": [
                  {
                    "id": "1733173276747465880",
                    "name": "[GIFT] Lăn khử mùi CM24 for Coolmen Perfumed Deodorant, 50 g",
                    "cover_image": {
                      "thumb_url_list": [
                        "https://p16-oec-sg.ibyteimg.com/tos-alisg-i-aphluv4xwc-sg/a8ed663e5c1a4f1092d3b9f9df75c22d~tplv-aphluv4xwc-resize-jpeg:300:300.jpeg?dr=15584&t=555f072d&ps=933b5bde&shp=1f22ac54&shcp=dc27e32f&idc=my&from=522366036",
                        "https://p19-oec-sg.ibyteimg.com/tos-alisg-i-aphluv4xwc-sg/a8ed663e5c1a4f1092d3b9f9df75c22d~tplv-aphluv4xwc-resize-jpeg:300:300.jpeg?dr=15584&t=555f072d&ps=933b5bde&shp=1f22ac54&shcp=dc27e32f&idc=my&from=522366036"
                      ]
                    },
                    "price_min": {
                      "amount_formatted": "99.000₫",
                      "amount_delimited": "99.000",
                      "amount": "99000",
                      "currency_code": "VND",
                      "currency_symbol": "₫",
                      "amount_kmb_formatted": "99K ₫"
                    },
                    "price_max": {
                      "amount_formatted": "99.000₫",
                      "amount_delimited": "99.000",
                      "amount": "99000",
                      "currency_code": "VND",
                      "currency_symbol": "₫",
                      "amount_kmb_formatted": "99K ₫"
                    },
                    "revenue": {
                      "amount_formatted": "0₫",
                      "amount_delimited": "0",
                      "amount": "0",
                      "currency_code": "VND",
                      "currency_symbol": "₫",
                      "amount_kmb_formatted": "0₫"
                    },
                    "inventory_cnt": 3582
                  },
                  {
                    "id": "1733188436858733720",
                    "name": "[MUA 1 TẶNG 2] Nước Hoa Nam Iconic Perfume CM24 For Coolmen 68ml Phiên Bản Đặc Biệt Cho Phái Mạnh",
                    "cover_image": {
                      "thumb_url_list": [
                        "https://p16-oec-sg.ibyteimg.com/tos-alisg-i-aphluv4xwc-sg/a75d16dbb63f43c68f88c23817df9189~tplv-aphluv4xwc-resize-jpeg:300:300.jpeg?dr=15584&t=555f072d&ps=933b5bde&shp=1f22ac54&shcp=dc27e32f&idc=my&from=522366036",
                        "https://p19-oec-sg.ibyteimg.com/tos-alisg-i-aphluv4xwc-sg/a75d16dbb63f43c68f88c23817df9189~tplv-aphluv4xwc-resize-jpeg:300:300.jpeg?dr=15584&t=555f072d&ps=933b5bde&shp=1f22ac54&shcp=dc27e32f&idc=my&from=522366036"
                      ]
                    },
                    "price_min": {
                      "amount_formatted": "179.000₫",
                      "amount_delimited": "179.000",
                      "amount": "179000",
                      "currency_code": "VND",
                      "currency_symbol": "₫",
                      "amount_kmb_formatted": "179K ₫"
                    },
                    "price_max": {
                      "amount_formatted": "1.058.000₫",
                      "amount_delimited": "1.058.000",
                      "amount": "1058000",
                      "currency_code": "VND",
                      "currency_symbol": "₫",
                      "amount_kmb_formatted": "1,1Tr ₫"
                    },
                    "revenue": {
                      "amount_formatted": "675.359₫",
                      "amount_delimited": "675.359",
                      "amount": "675359",
                      "currency_code": "VND",
                      "currency_symbol": "₫",
                      "amount_kmb_formatted": "675,4K ₫"
                    },
                    "inventory_cnt": 2933
                  },
                  {
                    "id": "1734919633043752088",
                    "name": "[GIFT] Nước hoa Active Day 9ml",
                    "cover_image": {
                      "thumb_url_list": [
                        "https://p16-oec-sg.ibyteimg.com/tos-alisg-i-aphluv4xwc-sg/0e502b7fb5d14835a2fe3c910aa8ccbe~tplv-aphluv4xwc-resize-jpeg:300:300.jpeg?dr=15584&t=555f072d&ps=933b5bde&shp=1f22ac54&shcp=dc27e32f&idc=my&from=522366036"
                      ]
                    },
                    "price_min": {
                      "amount_formatted": "999.000₫",
                      "amount_delimited": "999.000",
                      "amount": "999000",
                      "currency_code": "VND",
                      "currency_symbol": "₫",
                      "amount_kmb_formatted": "999K ₫"
                    },
                    "price_max": {
                      "amount_formatted": "999.000₫",
                      "amount_delimited": "999.000",
                      "amount": "999000",
                      "currency_code": "VND",
                      "currency_symbol": "₫",
                      "amount_kmb_formatted": "999K ₫"
                    },
                    "revenue": {
                      "amount_formatted": "0₫",
                      "amount_delimited": "0",
                      "amount": "0",
                      "currency_code": "VND",
                      "currency_symbol": "₫",
                      "amount_kmb_formatted": "0₫"
                    },
                    "inventory_cnt": 154
                  }
                ]
              }
            }
          }
        ]
      }
    ]
  }
}
```

---

## 5. Giải thích chi tiết các trường trong Response
Dưới đây là mô tả chi tiết các trường dữ liệu trong mảng `products` liên kết của mỗi video:

| Tên trường (Key) | Kiểu dữ liệu | Ý nghĩa chi tiết |
| :--- | :--- | :--- |
| `id` | `string` | ID sản phẩm (ví dụ: `"1733173276747465880"`) |
| `name` | `string` | Tên đầy đủ của sản phẩm |
| `cover_image.thumb_url_list` | `array` | Danh sách URL ảnh thu nhỏ đại diện sản phẩm |
| `price_min` / `price_max` | `object` | Giá bán nhỏ nhất / lớn nhất của sản phẩm trong ngày |
| `revenue` | `object` | Doanh thu bán sản phẩm này phát sinh qua video |
| `inventory_cnt` | `integer` | Số lượng tồn kho hiện tại của sản phẩm |

---

## 6. Cấu hình Ánh xạ Cơ sở Dữ liệu (DB Schema Mapping)
Dưới đây là bảng ánh xạ lưu trữ dữ liệu danh sách sản phẩm liên kết vào thực thể `ReportLiveKocDaily`:

| API Key (TikTok Response) | DB Column | Kiểu dữ liệu DB | Hàm chuyển đổi (Persist Logic) | Ghi chú |
| :--- | :--- | :--- | :--- | :--- |
| `videoToProductsMap[item_id].products` | `product_list` | `jsonb` (nullable) | `products` (Lưu trực tiếp mảng JSON) | Danh sách chi tiết các sản phẩm gắn trong video |
