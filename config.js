window.QUIZ_CONFIG = {
  // Dán link Web App Google Apps Script (/exec) vào đây sau khi tạo xong,
  // hoặc truyền tạm qua URL dạng: ?sheet=https://script.google.com/macros/s/.../exec
  SHEET_WEBAPP_URL: "https://script.google.com/macros/s/AKfycbyRKCnNzRBPbA7MH1ZdMOjlciAw5javkYGv0JOKwvbuldGtFa0aTvvBUKYV2eabzjqgsA/exec",

  TITLE: "VUI HỌC CÙNG CONY - KÌ 4",
  SUBTITLE: "HÀNH TRÌNH ĐẤT VIỆT – EM YÊU LỊCH SỬ & ĐỊA LÝ",
  SCHOOL_NAME: "Trường Nguyễn Huệ",
  GRADE_LABEL: "Khối 4",

  COVER: {
    topHeading: "CHÀO MỪNG CÁC BẠN HỌC SINH KHỐI 4",
    mainTitle: "VUI HỌC CÙNG CONY",
    termBadge: "KÌ 4",
    subjectTag: "History & Geography",
  },

  WELCOME: {
    banner: "HÀNH TRÌNH ĐẤT VIỆT - EM YÊU LỊCH SỬ ĐỊA LÝ",
    speech:
      "Chào các bạn lớp 4 thân yêu! Chào mừng các em đến với sân chơi “Hành trình Đất Việt – Em yêu Lịch sử & Địa lý”! Hôm nay, các em theo chân Cony, đến với hành trình đất Việt để chinh phục danh hiệu “Chiến sĩ Sử – Địa tài ba” nhé!",
  },

  QUESTIONS: {
    q1: {
      id: "q1",
      stepLabel: "Chặng 1 / 3",
      heading: "CHINH PHỤC NÓC NHÀ ĐÔNG DƯƠNG",
      instruction: "Bạn hãy giúp Cony tích vào đáp án đúng nhé.",
      prompt:
        "Đỉnh núi nào ở vùng Trung du và miền núi Bắc Bộ được mệnh danh là “Nóc nhà của Đông Dương” với độ cao 3.143 mét?",
      options: [
        "ĐỈNH MẪU SƠN",
        "ĐỈNH PHAN-XI-PĂNG",
        "ĐỈNH TÂY CÔN LĨNH",
      ],
      correctIndex: 1,
      image: "assets/fansipan.jpg",
      imageAlt: "Ảnh đỉnh Phan-xi-păng",
    },

    q2: {
      id: "q2",
      stepLabel: "Chặng 2 / 3",
      heading: "TÌM VỀ VÙNG ĐẤT TỔ",
      instruction: "Bạn hãy giúp Cony tích vào đáp án đúng nhé.",
      prompt:
        "Trong câu chuyện truyền thuyết “Con Rồng cháu Tiên”, người con trưởng theo mẹ Âu Cơ lên núi đã được tôn làm vua, lấy hiệu là Hùng Vương. Em hãy cho biết Vua Hùng đã chọn nơi nào để đóng đô?",
      options: [
        "Phong Châu",
        "Thăng Long",
        "Cổ Loa",
        "Hoa Lư",
      ],
      correctIndex: 0,
      image: "assets/den-hung.jpg",
      imageAlt: "Ảnh Đền Hùng",
    },

    q3: {
      id: "q3",
      stepLabel: "Chặng 3 / 3",
      heading: "DẤU ẤN THÀNH PHỐ MANG TÊN BÁC",
      instruction:
        "Bạn hãy giúp Cony điền tên địa danh còn thiếu vào chỗ chấm sao cho thích hợp:",
      partBefore:
        "Thành phố Hồ Chí Minh có nhiều di tích lịch sử nổi tiếng. Năm 1911, người thanh niên Nguyễn Tất Thành ra đi tìm đường cứu nước tại",
      partMiddle: ". Ngày 30/4/1975, quân giải phóng tiến vào",
      partAfter: ", đánh dấu ngày thống nhất đất nước.",
      blanks: [
        {
          id: "b1",
          label: "(1)",
          placeholder: "Nhập địa danh (1)...",
          canonical: "Bến Nhà Rồng",
          accepted: [
            "ben nha rong",
            "cang nha rong",
            "nha rong",
            "ben cang nha rong",
          ],
          image: "assets/ben-nha-rong.jpg",
          caption: "Gợi ý (1)",
        },
        {
          id: "b2",
          label: "(2)",
          placeholder: "Nhập địa danh (2)...",
          canonical: "Dinh Độc Lập",
          accepted: [
            "dinh doc lap",
            "hoi truong thong nhat",
            "dinh thong nhat",
          ],
          image: "assets/dinh-doc-lap.jpg",
          caption: "Gợi ý (2)",
        },
      ],
    },
  },

  REUNION: {
    friendSpeech: "Xin chào Cony, lâu lắm không gặp bạn.",
    conySpeech:
      "Nhờ sự giúp sức của các bạn nhỏ khối 4 của trường Nguyễn Huệ, cuối cùng mình cũng đã gặp được bạn.",
  },

  CLOSING: {
    speech:
      "Cảm ơn các bạn nhỏ khối 4 nhé. Cony hẹn gặp các bạn vào kì sau.",
    badgeTitle: "Chiến sĩ Sử – Địa tài ba",
    minScoreForTitle: 3,
  },
};
