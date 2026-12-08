import React from 'react';
import { FaBaby, FaApple, FaPen, FaBook, FaSchool, FaGraduationCap } from 'react-icons/fa';
import { MdOutlineLocalLibrary } from 'react-icons/md';
import { GRADE_2_LESSONS } from './Grade2Detail';

const BASE_GRADE_2_UNITS = [
  { 
    id: 1, 
    title: 'Unit 1: At my birthday party', 
    lessons: [
      {
        id: '1',
        title: 'Lesson 1',
        activities: [
          { id: '1', title: '1. Listen and repeat' },
          { id: '2', title: '2. Point and say' }
        ]
      },
      {
        id: '2',
        title: 'Lesson 2',
        activities: [
          { id: '3', title: '3. Listen and chant' },
          { id: '4', title: '4. Listen and tick' },
          { id: '5', title: '5. Look and write' }
        ]
      },
      {
        id: '3',
        title: 'Lesson 3',
        activities: [
          { id: '6', title: '6. Listen and repeat' },
          { id: '7', title: '7. Let’s talk' },
          { id: '8', title: '8. Let’s sing' }
        ]
      }
    ]
  },
  { 
    id: 2, 
    title: 'Unit 2: In the backyard', 
    lessons: [
      {
        id: '1',
        title: 'Lesson 1',
        activities: [
          { id: '1', title: '1. Listen and repeat' },
          { id: '2', title: '2. Point and say' }
        ]
      },
      {
        id: '2',
        title: 'Lesson 2',
        activities: [
          { id: '3', title: '3. Listen and chant' },
          { id: '4', title: '4. Listen and circle' },
          { id: '5', title: '5. Look and write' }
        ]
      },
      {
        id: "3",
        title: "Lesson 3",
        activities: [
          { id: '6', title: "6. Listen and repeat" },
          { id: '7', title: "7. Let's talk" },
          { id: '8', title: "8. Let's sing!" }
        ]
      }
    ]
  },
  { id: 'fun1', title: 'Fun time 1', isSpecial: true, isFuntime: true, lessons: [] },
  { id: 3, title: 'Unit 3: At the seaside', lessons: [] },
  { id: 4, title: 'Unit 4: In the countryside', lessons: [] },
  { id: 'rev1', title: 'Review 1', isSpecial: true, isReview: true, lessons: [] },
  { id: 5, title: 'Unit 5: In the classroom', lessons: [] },
  { id: 6, title: 'Unit 6: On the farm', lessons: [] },
  { id: 'fun2', title: 'Fun time 2', isSpecial: true, isFuntime: true, lessons: [] },
  { id: 7, title: 'Unit 7: In the kitchen', lessons: [] },
  { id: 8, title: 'Unit 8: In the village', lessons: [] },
  { id: 'rev2', title: 'Review 2', isSpecial: true, isReview: true, lessons: [] },
  { id: 9, title: 'Unit 9: In the grocery store', lessons: [] },
  { id: 10, title: 'Unit 10: At the zoo', lessons: [] },
  { id: 'fun3', title: 'Fun time 3', isSpecial: true, isFuntime: true, lessons: [] },
  { id: 11, title: 'Unit 11: In the playground', lessons: [] },
  { id: 12, title: 'Unit 12: At the café', lessons: [] },
  { id: 'rev3', title: 'Review 3', isSpecial: true, isReview: true, lessons: [] },
  { id: 13, title: 'Unit 13: In the maths class', lessons: [] },
  { id: 14, title: 'Unit 14: At home', lessons: [] },
  { id: 'fun4', title: 'Fun time 4', isSpecial: true, isFuntime: true, lessons: [] },
  { id: 15, title: 'Unit 15: In the clothes shop', lessons: [] },
  { id: 16, title: 'Unit 16: At the campsite', lessons: [] },
  { id: 'rev4', title: 'Review 4', isSpecial: true, isReview: true, lessons: [] },
];

export const GRADE_CONFIG = {
  '1': { 
    name: 'Lớp 1', icon: <FaApple />, color: '#FFEBEE', iconBg: '#EF9A9A',
    books: [
      { id: 'SGK', name: 'SÁCH GIÁO KHOA', cover: '/assets/images/sgk1.webp', pdfPath: '/assets/pdfs/SGK1.pdf' },
      { id: 'SBT', name: 'SÁCH BÀI TẬP', cover: '/assets/images/sbt1.png', pdfPath: '/assets/pdfs/SBT1.pdf' }
    ],
    units: []
  },
  '2': { 
    name: 'Lớp 2', icon: <FaPen />, color: '#FFF3E0', iconBg: '#FFCC80',
    books: [
      { 
        id: 'SGK', 
        name: 'SÁCH GIÁO KHOA', 
        cover: '../assets/images/sgk.jpg', // SỬA THÀNH STRING NÀY
        color: '#FB8C00', 
        pdfPath: '../assets/pdfs/GlobalSuccess2.pdf' // SỬA THÀNH STRING NÀY
      },
      { 
        id: 'SBT', 
        name: 'SÁCH BÀI TẬP', 
        cover: '../assets/images/sbt.jpg', // SỬA THÀNH STRING NÀY
        color: '#039BE5', 
        pdfPath: '../assets/pdfs/SBT2.pdf' // SỬA THÀNH STRING NÀY
      }
    ],
    // Ánh xạ Index mảng thực tế để trích xuất dữ liệu, sửa triệt để lỗi mất bài
    units: BASE_GRADE_2_UNITS.map((unit, uIdx) => {
      const isFuntime = unit.isFuntime || String(unit.id).includes('fun');
      const targetKey = isFuntime ? `unit_funtime${unit.id === 'fun1' ? '1' : unit.id}` : `unit_${unit.id}`;
      const detailSource = GRADE_2_LESSONS[targetKey];

      if (isFuntime) {
        return {
          ...unit,
          id: unit.id === 'fun1' ? 'funtime1' : unit.id, 
          type: 'funtime',
          lessons: [], 
          activities: detailSource?.activities?.map((act, aIdx) => ({
            ...act,
            id: String(aIdx + 1),
            lessonKey: act.lessonKey,
            contentData: act 
          })) || []
        };
      }

      return {
        ...unit,
        type: unit.isReview ? 'review' : 'unit',
        id: unit.id,
        // THÊM DÒNG NÀY ĐỂ GIỮ LẠI VOCAB:
        vocab: detailSource?.vocab || [], 
        lessons: unit.lessons?.map((lesson, lIdx) => {
          const matchingLessonFromDetail = detailSource?.lessons?.[lIdx];
          
          return {
            ...lesson,
            activities: lesson.activities?.map((act, aIdx) => {
              const matchingActFromDetail = matchingLessonFromDetail?.activities?.[aIdx];
              return {
                ...act,
                lessonKey: matchingActFromDetail?.lessonKey || `SGK_U${unit.id}_L${lIdx + 1}_A${aIdx + 1}`,
                contentData: matchingActFromDetail || null
              };
            })
          };
        })
      };
    })
  },
  '3': { 
    name: 'Lớp 3', icon: <FaBook />, color: '#FFFDE7', iconBg: '#FFF59D', 
    books: [
      { id: 'SGK3-1', name: 'SÁCH GIÁO KHOA TẬP 1', cover: '/assets/images/sgk3-1.png', color: '#4CAF50', pdfPath: '/assets/pdfs/GlobalSuccess3_1.pdf' },
      { id: 'SGK3-2', name: 'SÁCH GIÁO KHOA TẬP 2', cover: '/assets/images/sgk3-2.jpg', color: '#8BC34A', pdfPath: '/assets/pdfs/GlobalSuccess3_2.pdf' },
      { id: 'SBT3', name: 'SÁCH BÀI TẬP', cover: '/assets/images/sbt3.webp', color: '#00BCD4', pdfPath: '/assets/pdfs/SachBaiTap3.pdf' }
    ],
    units: []
  },
  '4': { 
    name: 'Lớp 4', icon: <MdOutlineLocalLibrary />, color: '#F1F8E9', iconBg: '#C5E1A5', 
    books: [{ id: 'SGK', name: 'SÁCH GIÁO KHOA', color: '#827717', pdfPath: '/assets/GlobalSuccess4.pdf' }],
    units: []
  },
  '5': { 
    name: 'Lớp 5', icon: <FaSchool />, color: '#E8F5E9', iconBg: '#A5D6A7', 
    books: [{ id: 'SGK', name: 'SÁCH GIÁO KHOA', color: '#2E7D32', pdfPath: '/assets/GlobalSuccess5.pdf' }],
    units: []
  },
  '6': { 
    name: 'Lớp 6', icon: <FaSchool />, color: '#E0F2F1', iconBg: '#80CBC4', 
    books: [{ id: 'SGK', name: 'SÁCH GIÁO KHOA', color: '#00695C', pdfPath: '/assets/GlobalSuccess6.pdf' }],
    units: []
  },
  '7': { 
    name: 'Lớp 7', icon: <FaSchool />, color: '#E0F7FA', iconBg: '#80DEEA', 
    books: [{ id: 'SGK', name: 'SÁCH GIÁO KHOA', color: '#00838F', pdfPath: '/assets/GlobalSuccess7.pdf' }],
    units: []
  },
  '8': { 
    name: 'Lớp 8', icon: <FaSchool />, color: '#E1F5FE', iconBg: '#81D4FA', 
    books: [{ id: 'SGK', name: 'SÁCH GIÁO KHOA', color: '#0077C2', pdfPath: '/assets/GlobalSuccess8.pdf' }],
    units: []
  },
  '9': { 
    name: 'Lớp 9', icon: <FaSchool />, color: '#E8EAF6', iconBg: '#9FA8DA', 
    books: [{ id: 'SGK', name: 'SÁCH GIÁO KHOA', color: '#283593', pdfPath: '/assets/GlobalSuccess9.pdf' }],
    units: []
  },
  '10': { 
    name: 'Lớp 10', icon: <FaGraduationCap />, color: '#EDE7F6', iconBg: '#B39DDB', 
    books: [{ id: 'SGK', name: 'SÁCH GIÁO KHOA', color: '#4527A0', pdfPath: '/assets/GlobalSuccess10.pdf' }],
    units: []
  },
  '11': { 
    name: 'Lớp 11', icon: <FaGraduationCap />, color: '#F3E5F5', iconBg: '#CE93D8', 
    books: [{ id: 'SGK', name: 'SÁCH GIÁO KHOA', color: '#6A1B9A', pdfPath: '/assets/GlobalSuccess11.pdf' }],
    units: []
  },
  '12': { 
    name: 'Lớp 12', icon: <FaGraduationCap />, color: '#FAFAFA', iconBg: '#BDBDBD', 
    books: [{ id: 'SGK', name: 'SÁCH GIÁO KHOA', color: '#37474F', pdfPath: '/assets/GlobalSuccess12.pdf' }],
    units: []
  },
};