/**
 * ============================================================
 *  CẤU HÌNH TRANG WEB CHÚC MỪNG SINH NHẬT (DỄ CHỈNH SỬA)
 * ============================================================
 *  Cách 1 (dễ nhất): Mở trang chỉnh sửa riêng tại đường dẫn:
 *      edit.html   (ví dụ: https://nhatanh0702.github.io/hpbd-my-hanh/edit.html)
 *  Chỉnh sửa xong -> bấm "Tải config.js" -> thay file js/config.js này.
 *
 *  Cách 2: Sửa trực tiếp các dòng chữ trong dấu ngoặc kép "..." bên dưới.
 */

window.BIRTHDAY_CONFIG = {
  // Tiêu đề và tên người nhận ở đầu trang
  siteTitle: "Chúc Mừng Sinh Nhật!",
  recipientName: "Mỹ Hạnh",
  subtitle: "Chúc bạn một ngày thật rực rỡ, nhiều tiếng cười và những điều dịu dàng nhất.",

  // Khu vực bánh kem tương tác
  cakeTitle: "Thổi nến & Ước một điều thật đẹp",
  cakeGuide: "Bấm vào từng ngọn nến để thổi tắt, hoặc nhấn nút bên dưới để thổi tất cả cùng lúc nhé!",
  candleCount: 5,
  afterBlowTitle: "Chúc điều ước của bạn sớm thành hiện thực!",
  afterBlowMessage: "Bây giờ hãy mở từng chiếc thiệp bên dưới để đọc những lời chúc dành riêng cho bạn nhé.",

  // Chỉ dẫn cách mở thiệp
  openGuideTitle: "Hướng dẫn mở thiệp",
  openGuideText: "Bấm vào từng phong bì bên dưới để mở và đọc lời chúc. Đọc xong bạn có thể bấm nút chuyển thiệp hoặc đóng để chọn phong bì khác.",

  // Phông chữ mặc định cho nội dung bên trong thiệp (5 lựa chọn chuẩn tiếng Việt):
  //   "be-vietnam"   -> Hiện đại, rõ nét, dễ đọc
  //   "lora"         -> Trang nhã, kiểu thư giấy cổ điển
  //   "quicksand"    -> Tròn trịa, nhẹ nhàng, thân thiện
  //   "patrick-hand" -> Viết tay tự nhiên, rất rõ dấu tiếng Việt
  //   "mali"         -> Viết tay dễ thương, vui tươi
  cardFont: "patrick-hand",

  // Danh sách các thiệp lời chúc (colorAccent: "coral", "amber", "mint", "sky")
  cards: [
    {
      id: "thiep-1",
      label: "Thiệp 1",
      title: "Mở đầu ngày mới thật vui",
      preview: "Một lời chúc nhẹ nhàng cho ngày đặc biệt nhất năm.",
      colorAccent: "coral",
      message:
        "Chúc mừng sinh nhật Mỹ Hạnh!\n\nMong rằng hôm nay của bạn bắt đầu bằng một nụ cười thật tươi, có những cuộc trò chuyện vui vẻ và thật nhiều khoảnh khắc khiến bạn thấy hạnh phúc.\n\n[Bạn có thể sửa đoạn lời chúc này tại trang edit.html]",
      signature: "— Người viết"
    },
    {
      id: "thiep-2",
      label: "Thiệp 2",
      title: "Những điều tuyệt vời ở tuổi mới",
      preview: "Gửi bạn thật nhiều sức khỏe và năng lượng tích cực.",
      colorAccent: "amber",
      message:
        "Chúc bạn bước sang tuổi mới luôn khỏe mạnh, bình an và giữ mãi sự nhiệt huyết như hiện tại.\n\nHy vọng mọi dự định bạn đang ấp ủ đều diễn ra suôn sẻ, và mỗi ngày trôi qua đều có thêm một lý do nhỏ để mỉm cười.\n\n[Bạn có thể thay bằng kỷ niệm hoặc lời chúc riêng tại edit.html]",
      signature: "— Người viết"
    },
    {
      id: "thiep-3",
      label: "Thiệp 3",
      title: "Cảm ơn vì đã ở đây",
      preview: "Một chút nhắn gửi chân thành dành cho bạn.",
      colorAccent: "mint",
      message:
        "Cảm ơn bạn vì luôn là một người bạn dễ mến và đáng quý.\n\nDù bận rộn đến đâu, mong bạn vẫn luôn dành chút thời gian chăm sóc bản thân và tận hưởng những niềm vui giản dị xung quanh mình.\n\n[Chỉnh sửa nội dung thiệp này thật dễ dàng tại edit.html]",
      signature: "— Người viết"
    },
    {
      id: "thiep-4",
      label: "Thiệp 4",
      title: "Lời hẹn cho những ngày sắp tới",
      preview: "Để dành cho lần gặp nhau gần nhất.",
      colorAccent: "sky",
      message:
        "Sinh nhật vui vẻ nhé!\n\nChúc tuổi mới mang đến cho bạn nhiều chuyến đi thú vị, nhiều trải nghiệm đáng nhớ và những người luôn yêu thương, ủng hộ bạn.\n\nHẹn sớm gặp nhau để chúc mừng trực tiếp nha!",
      signature: "— Người viết"
    }
  ],

  // Dòng chữ nhỏ ở cuối trang
  footerText: "Gửi tặng Mỹ Hạnh với thật nhiều niềm vui."
};
