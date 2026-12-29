# Mattica 3D: một ngày nắng

Trang tĩnh, không cần build. HTML, CSS, JavaScript thuần và three.js r180 đặt sẵn trong `vendor/`.
Chạy thử trên máy: `python3 -m http.server` rồi mở `http://localhost:8000` (mở thẳng `index.html` sẽ trắng trang).

## Sửa thông tin bán hàng

Mở `js/dulieu.js`:

- `SHOP`: số Zalo, hotline, địa chỉ, giờ mở cửa, đổi trả, bảo hành. Điền là trang tự hiện.
- `P`: tên, dáng, màu, mô tả 8 mẫu. `price`: cách tính giá. `RX`: phụ thu lắp độ. `SHIP`: phí giao.

## Cấu trúc

| File | Việc |
|---|---|
| `index.html`, `ngoai.css`, `trong.css` | khung trang, chữ, giao diện ngoài và trong |
| `js/main.js` | mốc thời gian, camera (`NGANG`, `DOC`, `CUA`), cuộn, tự hạ tải |
| `js/canh.js` | trời, cát, hồ, bệ đá, phố, cọ, màu theo giờ |
| `js/logo.js` | chữ Mattica 3D: đá ngọc, hoa, nhựa trong, sơn, đèn |
| `js/saigon.js` | trung tâm Sài Gòn nhìn từ Bến Nhà Rồng: từng toà trong `TOA`, vị trí ở `saigon()`, cây, thuyền |
| `js/quay.js` | cú máy mở đầu: bảng mốc giây, vị trí máy, điểm nhìn, ống kính |
| `js/buom.js` | bướm: đậu, vỗ cánh, bay; ảnh cánh ở `g4/buom*.webp` |
| `js/hoa.js` | cỏ, hoa giấy, bụi nắng |
| `js/kinh.js`, `js/xem.js` | dựng 8 mẫu kính, khung xoay 3D |
| `js/trong.js`, `js/gio.js` | cửa, trang nội dung, chi tiết, giỏ hàng |
| `g4/` | ảnh người mẫu, ảnh kính, nền theo giờ |

## Kiểm từng khung

`?p=0&quay=4.4` xem một giây bất kỳ trong cú máy mở đầu (0 tới 12).

`?p=0.285` xem một khung đứng yên, `?p=0.52&trong=ram` xem góc máy ở cửa Kính râm.

Đường dẫn: `#gong`, `#ram`, `#mau`, `#chon`, `#tat-ca`, `#kinh-man`, `#mattica`.
