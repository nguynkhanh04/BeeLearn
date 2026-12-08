export const GRADE_2_LESSONS = {

  "unit_1": {

    id: "1",

    title: "Unit 1: At my birthday party",

    type: "unit",

    vocab: [

      { id: 'u1_1', word: 'pasta', img: '🍝', audio: 'pasta.mp3' },

      { id: 'u1_2', word: 'popcorn', img: '🍿', audio: 'popcorn.mp3' },

      { id: 'u1_3', word: 'pizza', img: '🍕', audio: 'pizza.mp3' }

    ],

    lessons: [

      {

        id: "1",

        activities: [

          {

            id: "1", title: "1. Listen and repeat", lessonKey: "SGK_U1_L1_A1",

            pageNumber: 6, type: "record",

            audioItems: [

              { id: 1, word: 'P p', audio: 'p_sound.mp3', label: 'Âm /p/' },

              { id: 2, word: 'pasta', audio: 'pasta.mp3', label: 'Mì Ý' },

              { id: 3, word: 'popcorn', audio: 'popcorn.mp3', label: 'Bỏng ngô' },

              { id: 4, word: 'pizza', audio: 'pizza.mp3', label: 'Bánh Pizza' }

            ]

          },

          {

            id: "2", title: "2. Point and say", lessonKey: "SGK_U1_L1_A2",

            pageNumber: 6, type: "record",

            audioItems: [

              { id: 1, word: 'pasta', audio: 'pasta.mp3' },

              { id: 2, word: 'popcorn', audio: 'popcorn.mp3' },

              { id: 3, word: 'pizza', audio: 'pizza.mp3' }

            ]

          }

        ]

      },

      {

        id: "2",

        activities: [

          {

            id: "1", title: "3. Listen and chant", lessonKey: "SGK_U1_L2_A1",

            pageNumber: 7, type: "record",

            audioItems: [{ id: 1, word: "P, p, pasta. P, p, pizza...", audio: 'u1_chant.mp3' }]

          },

          {

            id: "2", title: "4. Listen and tick", lessonKey: "SGK_U1_L2_A2",

            pageNumber: 7, mainAudio: 'u1_lesson2_a4_all.mp3',

            questions: [

              { id: 1, options: [{ id: 'a' }, { id: 'b' }], correct: 'a' },

              { id: 2, options: [{ id: 'a' }, { id: 'b' }], correct: 'a' }

            ]

          },

          {

            id: "3", title: "5. Look and write", lessonKey: "SGK_U1_L2_A3",

            pageNumber: 7, type: "write", traceText: "P p"

          }

        ]

      },

      {

        id: "3",

        activities: [

          {

            id: "1", title: "6. Listen and repeat", lessonKey: "SGK_U1_L3_A1",

            pageNumber: 8, type: "record",

            audioItems: [{ id: 1, word: "The popcorn is yummy.", audio: 'popcorn_yummy.mp3' }]

          },

          {

            id: "2", title: "7. Let's talk", lessonKey: "SGK_U1_L3_A2",

            pageNumber: 8, type: "record", hideListenButton: true,

            audioItems: [{ id: 1, word: "The ______ is yummy.", audio: 'talk_template.mp3' }]

          },

          {

            id: "3", title: "8. Let's sing", lessonKey: "SGK_U1_L3_A3",

            pageNumber: 8, type: "record",

            audioItems: [{ id: 1, word: "Song: It's my birthday party...", audio: 'u1_song.mp3' }]

          }

        ]

      }

    ]

  },



  // =========================================================================

  // 🏡 UNIT 2: IN THE BACKYARD

  // =========================================================================

  "unit_2": {

    id: "2",

    title: "Unit 2: In the backyard",

    vocab: [

      { id: 'u2_1', word: 'kite', img: '🪁', audio: 'kite.mp3' },

      { id: 'u2_2', word: 'bike', img: '🚲', audio: 'bike.mp3' },

      { id: 'u2_3', word: 'kitten', img: '🐱', audio: 'kitten.mp3' }

    ],

    type: "unit",

    lessons: [

      {

        id: "1",

        activities: [

          {

            id: "1", title: "1. Listen and repeat", lessonKey: "SGK_U2_L1_A1",

            pageNumber: 9, type: "record",

            audioItems: [

              { id: 1, word: 'K k', audio: 'k_sound.mp3', label: 'Âm /k/' },

              { id: 2, word: 'kite', audio: 'kite.mp3', label: 'Cái diều' },

              { id: 3, word: 'bike', audio: 'bike.mp3', label: 'Xe đạp' },

              { id: 4, word: 'kitten', audio: 'kitten.mp3', label: 'Con mèo con' }

            ]

          },

          {

            id: "2", title: "2. Point and say", lessonKey: "SGK_U2_L1_A2",

            pageNumber: 9, type: "record",

            audioItems: [

              { id: 1, word: 'kite', audio: 'kite.mp3' },

              { id: 2, word: 'bike', audio: 'bike.mp3' },

              { id: 3, word: 'kitten', audio: 'kitten.mp3' }

            ]

          }

        ]

      },

      {

        id: "2",

        activities: [

          {

            id: "1", title: "3. Listen and chant", lessonKey: "SGK_U2_L2_A3",

            pageNumber: 10, type: "record",

            audioItems: [

              { id: 1, word: "K, k, kite. K, k, bike...", audio: 'u2_chant_all.mp3' }

            ]

          },

          {

            id: "2", title: "4. Listen and circle", lessonKey: "SGK_U2_L2_A4",

            pageNumber: 10, mainAudio: 'u2_lesson2_a4_all.mp3',

            questions: [

              { id: 1, text: "Câu 1:", options: [{ id: 'a' }, { id: 'b'}], correct: 'b' },

              { id: 2, text: "Câu 2:", options: [{ id: 'a'}, { id: 'b' }], correct: 'a' }

            ]

          },

          {

            id: "3", title: "5. Look and write", lessonKey: "SGK_U2_L2_A5",

            pageNumber: 10, type: "write", traceText: "K k"

          }

        ]

      },

      {

        id: "3",

        activities: [

          {

            id: "1", title: "6. Listen and repeat", lessonKey: "SGK_U2_L3_A6",

            pageNumber: 11, type: "record",

            audioItems: [

              { id: 1, word: "Is she flying a kite? — Yes, she is.", audio: 'u2_l3_a6_1.mp3' },

              { id: 2, word: "Is he flying a kite? — No, he isn't.", audio: 'u2_l3_a6_2.mp3' }

            ]

          },

          {

            id: "2", title: "7. Let's talk", lessonKey: "SGK_U2_L3_A7",

            pageNumber: 11, type: "record", hideListenButton: true,

            audioItems: [

              { id: 1, word: "Is he ______? — Yes, ______ / No, ______", audio: 'u2_talk_he.mp3' },

              { id: 2, word: "Is she ______? — Yes, ______ / No, ______", audio: 'u2_talk_she.mp3' }

            ]

          },

          {

      id: "3", title: "8. Let's sing!", lessonKey: "SGK_U2_L3_A8",

      pageNumber: 11, type: "record",

      audioItems: [

        // Sửa ở đây: Thay vì 2 dòng p1, p2, bạn gộp thành 1 dòng duy nhất

        { id: 1, word: "Song: Where's Kate? Where's Ken?...", audio: 'u2_song.mp3' }

      ]

    }

        ]

      }

    ]

  },



  // =========================================================================

  // 🎉 FUN TIME 1 (TRANG 12 - 13) - CẤU TRÚC PHẲNG LỌC SẠCH DẤU CÂU

  // =========================================================================

  "unit_funtime1": {

    id: "funtime1",

    title: "Fun time 1",

    type: "funtime",

    pageNumber: 12,

    activities: [

      {

        id: "1",

        title: "1. Find and circle the words. Then say. (Trang 12)",

        lessonKey: "SGK_FT1_P12_A1",

        type: "quiz_and_say",

        questions: [

          { id: 1, text: "a: obspizzanm", options: [{ id: 'a', label: 'pizza' }, { id: 'b', label: 'pasta' }], correct: 'a' },

          { id: 2, text: "b: vokittenbh", options: [{ id: 'a', label: 'kite' }, { id: 'b', label: 'kitten' }], correct: 'b' },

          { id: 3, text: "c: abpopcornd", options: [{ id: 'a', label: 'pasta' }, { id: 'b', label: 'popcorn' }], correct: 'b' },

          { id: 4, text: "d: mkbikebdal", options: [{ id: 'a', label: 'bike' }, { id: 'b', label: 'kite' }], correct: 'a' }

        ],

        audioItems: [

          { id: 1, word: "Câu a: ", audio: "pizza.mp3" },

          { id: 2, word: "Câu b: ", audio: "kitten.mp3" },

          { id: 3, word: "Câu c: ", audio: "popcorn.mp3" },

          { id: 4, word: "Câu d: ", audio: "bike.mp3" }

        ]

      },

      {

        id: "2",

        title: "2. Let's play: Stand up! Sit down! (Trang 12)",

        lessonKey: "SGK_FT1_P12_A2",

        type: "reflex_game",

        instruction: "Lắng nghe từ được phát âm. Nếu từ nghe được KHỚP với Icon hiển thị, bấm chọn 'Stand up!'. Nếu KHÔNG KHỚP, hãy bấm 'Sit down!'.",

        questions: [

          { id: 1, text: "🍕", options: [{ id: 'up', label: 'Stand up! ' }, { id: 'down', label: 'Sit down! ' }], correct: 'up', audio: 'pizza.mp3' },

          { id: 2, text: "🚲", options: [{ id: 'up', label: 'Stand up! ' }, { id: 'down', label: 'Sit down! ' }], correct: 'down', audio: 'popcorn.mp3' },

          { id: 3, text: "🐱", options: [{ id: 'up', label: 'Stand up! ' }, { id: 'down', label: 'Sit down! ' }], correct: 'up', audio: 'kitten.mp3' }

        ]

      },

      {

        id: "3",

        title: "3. Look, read and write. Then say aloud. (Trang 13)",

        lessonKey: "SGK_FT1_P13_A3",

        type: "quiz_and_say",

        questions: [

          { id: 1, text: "Câu 1:", options: [{ id: 'a', label: 'pizza' }, { id: 'b', label: 'pasta' }], correct: 'a' },

          { id: 2, text: "Câu 2:", options: [{ id: 'a', label: 'bike' }, { id: 'b', label: 'kite' }], correct: 'b' },

          { id: 3, text: "Câu 3:", options: [{ id: 'a', label: 'kite' }, { id: 'b', label: 'bike' }], correct: 'b' },

          { id: 4, text: "Câu 4:", options: [{ id: 'a', label: 'pizza' }, { id: 'b', label: 'pasta' }], correct: 'b' }

        ],

        audioItems: [

          { id: 1, word: "The pizza is yummy", audio: "pizza_yummy.mp3" },

          { id: 2, word: "Is he flying a kite", audio: "flying_kite.mp3" },

          { id: 3, word: "Is she riding a bike", audio: "riding_bike.mp3" },

          { id: 4, word: "The pasta is yummy", audio: "pasta_yummy.mp3" }

        ]

      },

      {

        id: "4",

        title: "4. Let's play: Spelling chain (Trang 13)",

        lessonKey: "SGK_FT1_P13_A4",

        type: "write",

        traceText: "Spelling Chain",

        instruction: "Trò chơi chuỗi đánh vần từ vựng. Học sinh hãy nhìn vào tranh, mở vở ô ly ra và tập viết lại chính xác các từ mới đã học: pizza, pasta, popcorn, kite, bike, kitten và tập đánh vần!"

      }

    ]

  }

}; 