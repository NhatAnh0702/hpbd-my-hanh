/**
 * ============================================================
 *  CẤU HÌNH TRANG WEB CHÚC MỪNG SINH NHẬT MỸ HẠNH
 * ============================================================
 *  Mọi lời chúc và thông tin đều tập trung ở file này để dễ sửa.
 *  Bạn chỉ cần đổi nội dung nằm trong dấu ngoặc kép "..."
 *  (hoặc mở đường dẫn edit.html để chỉnh trực quan rồi tải file).
 *
 *  - accentColor hỗ trợ: "rose", "honey", "sage", "sky"
 *  - sealIcon hỗ trợ:    "heart", "star", "flower", "sparkle", "moon"
 *  - candleCount:        số ngọn nến từ 1 đến tối đa 8
 */

window.BIRTHDAY_CONFIG = {
  // Tiêu đề chính (tên người nhận sẽ tự nổi bật trong thẻ <span>)
  siteTitle: "Chúc mừng sinh nhật,",
  recipientName: "Mỹ Hạnh",
  subtitle: "Dành một chút lặng yên cho riêng bạn trước khi mở những điều nhỏ bé hôm nay.",

  // Nghi thức thổi nến (Hồi 1: tối đa 8 ngọn)
  candleCount: 5,
  cakeHint: "Chạm hoặc vuốt nhẹ qua từng ngọn lửa để thổi nến",
  blowAllLabel: "Thổi một hơi tắt hết",
  afterBlowTitle: "Ước một điều thật dịu dàng nhé.",
  afterBlowMessage: "Mong tuổi mới của bạn luôn ấm áp, an yên và có thật nhiều ngày vui.",
  relightLabel: "Thắp lại nến",
  backToCakeLabel: "← Xem bánh kem",

  // Gợi ý nhẹ duy nhất ở bàn thiệp (Hồi 2)
  cardsHint: "Chạm nhẹ để bóc từng phong bì thư",

  // Danh sách các phong bì lời chúc
  // (Mặt ngoài chỉ hiển thị coverText ngắn — không ghi số thứ tự)
  cards: [
    {
      id: "buoi-sang-vui",
      coverText: "Gửi một ngày thật êm",
      title: "Mở đầu ngày mới thật vui",
      body:
        "Chúc mừng sinh nhật Mỹ Hạnh!\n\nMong rằng hôm nay của bạn bắt đầu bằng một nụ cười thật tươi, có những cuộc trò chuyện ấm áp và thật nhiều khoảnh khắc khiến bạn thấy hạnh phúc.\n\n[Bạn có thể chỉnh sửa lời chúc này tại edit.html hoặc trong js/config.js.]",
      signature: "Thân gửi bạn",
      accentColor: "rose",
      sealIcon: "heart"
    },
    {
      id: "tuoi-moi-binh-an",
      coverText: "Cho tuổi mới rực rỡ",
      title: "Những điều dịu dàng phía trước",
      body:
        "Chúc bạn bước sang tuổi mới luôn khỏe mạnh, bình an và giữ mãi sự nhiệt huyết như hiện tại.\n\nHy vọng mọi dự định bạn đang ấp ủ đều đi đúng nhịp bạn mong, và mỗi ngày trôi qua đều có thêm một lý do nhỏ để mỉm cười.\n\n[Thay bằng kỷ niệm hoặc lời chúc riêng của bạn nhé.]",
      signature: "Gửi thật nhiều may mắn",
      accentColor: "honey",
      sealIcon: "star"
    },
    {
      id: "cam-on-vi-da-o-day",
      coverText: "Chút nhắn gửi riêng",
      title: "Cảm ơn vì đã luôn dễ mến",
      body:
        "Cảm ơn bạn vì luôn là một người bạn chân thành và đáng quý.\n\nDù bận rộn đến đâu, mong bạn vẫn luôn dành chút thời gian chăm sóc bản thân và tận hưởng những niềm vui giản dị xung quanh mình.\n\n[Bạn có thể viết thêm lời nhắn thân mật tại đây.]",
      signature: "Luôn quý mến bạn",
      accentColor: "sage",
      sealIcon: "flower"
    },
    {
      id: "loi-hen-gan-nhat",
      coverText: "Hẹn một ngày gặp lại",
      title: "Lời hẹn cho những ngày sắp tới",
      body:
        "Sinh nhật thật vui nhé!\n\nChúc tuổi mới mang đến cho bạn nhiều chuyến đi thú vị, nhiều trải nghiệm đáng nhớ và những người luôn yêu thương, ủng hộ bạn.\n\nHẹn sớm gặp nhau để chúc mừng trực tiếp nha!",
      signature: "Hẹn sớm gặp bạn",
      accentColor: "sky",
      sealIcon: "sparkle"
    }
  ],

  footerText: "Gửi tặng Mỹ Hạnh."
};
