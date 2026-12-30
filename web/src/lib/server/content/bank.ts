import discounts from '../../../../../docs/vi-du/bai-giam-gia.json' with { type: 'json' };
import { scenarioSchema, type Scenario } from './schema.ts';

import { lesson, choice, numeric as number } from './builder.ts';

interface Course {
  id: string;
  title: string;
  subject: string;
  description: string;
  art: string;
  lessons: { id: string; content: Scenario }[];
}

export const courses: Course[] = [
  {
    id: 'numbers',
    title: 'Đọc số liệu bằng tiếng Anh',
    subject: 'Tiếng Anh',
    description:
      'Đọc thông báo giảm giá và báo cáo khảo sát. Phân biệt mức thay đổi với con số cuối cùng.',
    art: 'jacket',
    lessons: [
      { id: 'discounts', content: scenarioSchema.parse(discounts) },
      lesson(
        'survey',
        'Phần trăm hay điểm phần trăm?',
        'Tiếng Anh',
        [
          'Hiểu “from” và “to” khi mô tả một biến động.',
          'Tính hiệu giữa hai tỉ lệ phần trăm.',
          'Nhận ra sự khác nhau giữa “percent” và “percentage points”.'
        ],
        [
          choice(
            'Support rose from 40% to 50%. Chọn mọi câu mô tả đúng sự thay đổi này.',
            [
              'It rose by 10 percentage points.',
              'It rose by 10 percent.',
              'It rose by 25 percent.',
              'It rose to 10%.'
            ],
            [1, 3],
            'Mức chênh là 50 − 40 = 10 điểm phần trăm. So với mức đầu, tỉ lệ tăng là 10 ÷ 40 = 25%.',
            {
              o2: 'Nếu chỉ tăng 10% so với ban đầu, tỉ lệ mới sẽ là 40% × 1,1 = 44%.',
              o4: '“To” chỉ mức sau khi tăng, ở đây là 50%.'
            }
          ),
          choice(
            'Trong “rose from 40% to 50%”, con số nào là mức ban đầu?',
            ['50%', '40%', '10%'],
            2,
            '“From” chỉ điểm xuất phát. “To” đứng trước mức cuối cùng.'
          ),
          number(
            'Lấy tỉ lệ 50% trừ tỉ lệ 40%. Mức chênh là bao nhiêu điểm phần trăm?',
            'điểm phần trăm',
            10,
            'Để tìm số điểm phần trăm, chỉ cần trừ hai con số 50 − 40 = 10.'
          ),
          number(
            'Attendance went up from 60% to 72%. By how many percentage points did it rise?',
            'điểm phần trăm',
            12,
            'Mức chênh là 72 − 60 = 12 điểm phần trăm. Mức tăng tương đối sẽ là 12 ÷ 60 = 20%.'
          ),
          number(
            'The share of cyclists increased from 20% to 26%. What was the relative increase in percent?',
            '%',
            30,
            'Tỉ lệ tăng 6 điểm phần trăm. Để tính mức tăng tương đối, chia 6 cho 20 rồi nhân 100, được 30%.'
          )
        ]
      )
    ]
  },
  {
    id: 'math',
    title: 'Toán ứng dụng',
    subject: 'Toán',
    description: 'Pha đồ uống theo tỉ lệ và chọn phương án thuê xe phù hợp với lộ trình.',
    art: 'math',
    lessons: [
      lesson(
        'lemonade',
        'Pha đủ một bình nước chanh',
        'Toán',
        ['Đọc tỉ lệ hai thành phần.', 'Tìm lượng ứng với một phần.', 'Chia một tổng theo tỉ lệ.'],
        [
          choice(
            'Một bình gồm 2 phần siro và 5 phần nước. Để pha 840 ml hỗn hợp theo tỉ lệ này cần bao nhiêu siro?',
            ['120 ml', '240 ml', '336 ml', '600 ml'],
            2,
            'Cả bình có 2 + 5 = 7 phần. Mỗi phần là 840 ÷ 7 = 120 ml. Siro chiếm 2 phần, tức 240 ml.',
            {
              o1: '120 ml chỉ đủ cho một phần.',
              o3: '2/5 là tỉ số siro trên nước. Hỗn hợp gồm cả hai thành phần.',
              o4: '600 ml là lượng nước.'
            }
          ),
          number(
            'Hai phần siro và năm phần nước tạo thành mấy phần hỗn hợp?',
            'phần',
            7,
            'Tổng số phần bằng số phần siro cộng số phần nước, tức 2 + 5 = 7.'
          ),
          number(
            'Chia đều 840 ml thành 7 phần. Mỗi phần có bao nhiêu ml?',
            'ml',
            120,
            '840 ÷ 7 = 120 ml.'
          ),
          number(
            'Pha 600 ml đồ uống theo tỉ lệ nước ép và nước lọc là 1 : 3. Cần bao nhiêu ml nước ép?',
            'ml',
            150,
            'Một phần nước ép chiếm 1 trong 4 phần của hỗn hợp. Ta cần 600 ÷ 4 = 150 ml.'
          ),
          number(
            'Một thợ sơn pha màu xanh và trắng theo tỉ lệ 3 : 2 để có 750 ml sơn. Cần bao nhiêu ml sơn trắng?',
            'ml',
            300,
            'Mỗi phần có 750 ÷ 5 = 150 ml. Sơn trắng chiếm hai phần, tức 300 ml.'
          )
        ]
      ),
      lesson(
        'bike-rental',
        'Thuê xe theo giờ',
        'Toán',
        [
          'Nhận diện phí cố định.',
          'Tính khoản phí thay đổi theo thời gian.',
          'So sánh hai biểu phí tuyến tính.'
        ],
        [
          choice(
            'Thuê xe A mất 20 nghìn đồng mở khóa và 8 nghìn mỗi giờ. Xe B không mất phí mở khóa và giá 13 nghìn mỗi giờ. Thuê đúng 5 giờ thì sao?',
            [
              'Xe B rẻ hơn 5 nghìn',
              'Hai xe bằng giá',
              'Xe A rẻ hơn 5 nghìn',
              'Xe A rẻ hơn 25 nghìn'
            ],
            3,
            'Xe A hết 20 + 8 × 5 = 60 nghìn. Xe B hết 13 × 5 = 65 nghìn. Xe A rẻ hơn 5 nghìn.',
            { o4: 'Chênh lệch tiền giờ là 25 nghìn, nhưng riêng xe A còn 20 nghìn mở khóa.' }
          ),
          choice(
            'Khoản nào chỉ tính một lần cho mỗi chuyến xe A?',
            ['8 nghìn mỗi giờ', '20 nghìn mở khóa'],
            2,
            'Phí mở khóa tính một lần lúc bắt đầu chuyến đi.'
          ),
          number(
            'Riêng tiền giờ của xe A là 8 nghìn mỗi giờ. Đi 5 giờ hết bao nhiêu nghìn đồng tiền giờ?',
            'nghìn đồng',
            40,
            'Tiền giờ là 8 × 5 = 40 nghìn. Phí mở khóa được cộng riêng.'
          ),
          number(
            'Xe A thu 20 nghìn cộng 8 nghìn/giờ. Xe B thu 13 nghìn/giờ. Thuê mấy giờ thì hai xe bằng giá?',
            'giờ',
            4,
            'Xe A tiết kiệm 5 nghìn mỗi giờ. Cần 20 ÷ 5 = 4 giờ để bù phí mở khóa.'
          ),
          number(
            'Gói in A thu 30 nghìn phí ban đầu cộng 1 nghìn/trang. Gói B thu 3 nghìn/trang. In 25 trang thì gói A rẻ hơn mấy nghìn đồng?',
            'nghìn đồng',
            20,
            'Gói A hết 30 + 25 = 55 nghìn. Gói B hết 3 × 25 = 75 nghìn. Chênh lệch là 20 nghìn.'
          )
        ]
      )
    ]
  },
  {
    id: 'science',
    title: 'Khoa học tự nhiên',
    subject: 'Vật lý',
    description:
      'Đo khối lượng riêng bằng bình chia độ và tính điện năng tiêu thụ của thiết bị trong nhà.',
    art: 'science',
    lessons: [
      lesson(
        'density',
        'Viên đá trong bình nước',
        'Vật lý',
        [
          'Đọc mức nước trước và sau khi thả vật.',
          'Dùng công thức khối lượng riêng.',
          'Kết hợp kết quả đo khối lượng và thể tích.'
        ],
        [
          choice(
            'Thả chìm hoàn toàn viên đá nặng 90 g vào một bình nước. Mực nước từ 50 ml lên 80 ml. Đá không hút nước. Khối lượng riêng của đá là bao nhiêu?',
            ['30 g/cm³', '3 g/cm³', '9 g/cm³', '90 g/cm³'],
            2,
            'Thể tích viên đá bằng lượng nước dâng thêm, tức 30 ml = 30 cm³. Khối lượng riêng là 90 ÷ 30 = 3 g/cm³.',
            { o1: '30 là số đo thể tích tính theo cm³.', o4: '90 g là khối lượng của cả viên đá.' }
          ),
          number(
            'Mực nước từ 50 ml lên 80 ml. Thể tích nước bị viên đá chiếm chỗ là bao nhiêu?',
            'ml',
            30,
            'Lấy 80 − 50 = 30 ml. Chỉ phần tăng thêm là thể tích viên đá.'
          ),
          choice(
            'Vật có khối lượng m và thể tích V. Công thức nào cho khối lượng riêng?',
            ['V ÷ m', 'm × V', 'm ÷ V'],
            3,
            'Khối lượng riêng cho biết khối lượng trong mỗi đơn vị thể tích, nên lấy m chia cho V.'
          ),
          number(
            'Một khối kim loại nặng 160 g, làm nước dâng từ 40 lên 60 ml khi chìm hẳn. Khối lượng riêng của khối này là bao nhiêu?',
            'g/cm³',
            8,
            'Thể tích là 20 ml = 20 cm³. Khối lượng riêng là 160 ÷ 20 = 8 g/cm³.'
          ),
          number(
            'Thả chìm một viên bi thủy tinh 48 g vào bình, mực nước từ 120 ml lên 144 ml. Khối lượng riêng của viên bi là bao nhiêu?',
            'g/cm³',
            2,
            'Viên bi chiếm 144 − 120 = 24 cm³. Chia 48 g cho 24 cm³ được 2 g/cm³.'
          )
        ]
      ),
      lesson(
        'power',
        'Đèn nào dùng ít điện hơn?',
        'Vật lý',
        [
          'Phân biệt công suất và điện năng.',
          'Tìm thời gian hoạt động.',
          'Tính điện năng theo công suất và thời gian.'
        ],
        [
          choice(
            'Đèn bàn 8 W sáng 6 giờ và đèn trần 20 W sáng 2 giờ, mỗi đèn có công suất không đổi. Đèn nào dùng ít điện hơn?',
            ['Đèn bàn', 'Hai đèn bằng nhau', 'Đèn trần'],
            3,
            'Đèn bàn dùng 8 × 6 = 48 Wh. Đèn trần dùng 20 × 2 = 40 Wh, ít hơn 8 Wh.',
            { o1: 'Đèn bàn có công suất nhỏ hơn nhưng sáng lâu gấp ba lần.' }
          ),
          choice(
            'Ký hiệu W ghi trên bóng đèn biểu thị đại lượng nào?',
            ['Công suất', 'Điện năng', 'Thời gian'],
            1,
            'Watt (W) là đơn vị công suất. Watt giờ (Wh) đo điện năng.'
          ),
          number(
            'Đèn trần công suất 20 W sáng đều trong 2 giờ. Nó tiêu thụ bao nhiêu Wh?',
            'Wh',
            40,
            'Lấy công suất theo W nhân thời gian theo giờ. 20 × 2 = 40 Wh.'
          ),
          number(
            'Một chiếc quạt dùng 30 W trong 5 giờ mỗi ngày. Sau 2 ngày, quạt đã dùng bao nhiêu Wh?',
            'Wh',
            300,
            'Quạt chạy 10 giờ. Điện năng bằng 30 × 10 = 300 Wh.'
          ),
          number(
            'Máy chiếu 100 W chạy 3 giờ. Màn hình 60 W chạy 4 giờ. Máy chiếu tiêu thụ nhiều hơn bao nhiêu Wh?',
            'Wh',
            60,
            'Máy chiếu tiêu thụ 300 Wh, màn hình tiêu thụ 240 Wh. Hiệu là 60 Wh.'
          )
        ]
      )
    ]
  },
  {
    id: 'code',
    title: 'Tư duy lập trình',
    subject: 'Tin học',
    description:
      'Chạy thử từng bước của một thuật toán. Tìm vị trí phần tử và dự đoán kết quả của vòng lặp.',
    art: 'code',
    lessons: [
      lesson(
        'indexing',
        'Đếm từ số không',
        'Tin học',
        [
          'Nhận biết chỉ số đầu tiên.',
          'Đổi số thứ tự sang chỉ số.',
          'Truy cập phần tử của mảng JavaScript.'
        ],
        [
          choice(
            'Trong JavaScript, cho a = [12, 8, 15, 4]. Biểu thức a[2] có giá trị nào?',
            ['12', '8', '15', '4'],
            3,
            'Chỉ số lần lượt là 0, 1, 2, 3. Phần tử mang chỉ số 2 là phần tử thứ ba, có giá trị 15.',
            { o2: '8 là phần tử thứ hai và có chỉ số 1.' }
          ),
          number(
            'Trong JavaScript, phần tử đầu tiên của mảng có chỉ số bao nhiêu?',
            'chỉ số',
            0,
            'Mảng bắt đầu ở chỉ số 0.'
          ),
          number(
            'Nếu đếm chỉ số từ 0, phần tử thứ ba có chỉ số bao nhiêu?',
            'chỉ số',
            2,
            'Lấy số thứ tự trừ đi 1, được 3 − 1 = 2.'
          ),
          number(
            'Trong JavaScript, cho b = [9, 20, 7, 16]. Giá trị b[1] là bao nhiêu?',
            'giá trị',
            20,
            'Chỉ số 1 ứng với phần tử thứ hai là 20.'
          ),
          number(
            'Trong JavaScript, cho c = [4, 3, 10, 8, 12]. Giá trị của c[c.length - 2] là bao nhiêu?',
            'giá trị',
            8,
            'Mảng dài 5 nên chỉ số cần tìm là 3. Phần tử thứ tư có giá trị 8.'
          )
        ]
      ),
      lesson(
        'loop',
        'Theo dấu vòng lặp',
        'Tin học',
        [
          'Đọc điều kiện dừng.',
          'Theo dõi biến sau một lượt.',
          'Dự đoán kết quả của phép cộng dồn.'
        ],
        [
          choice(
            'Ban đầu s = 1. Lần lượt với i bằng 1, 2, 3, ta gán s = s + i. Kết thúc, s bằng bao nhiêu?',
            ['3', '4', '6', '7'],
            4,
            'Biến s lần lượt nhận 2, 4 rồi 7. Phải tính cả giá trị 1 ban đầu.',
            { o3: '6 là tổng ba giá trị của i. Hãy cộng cả s ban đầu.' }
          ),
          choice(
            'i bắt đầu tại 1, tăng 1 mỗi lượt và lặp khi i < 4. Chọn mọi giá trị i xuất hiện trong thân vòng lặp.',
            ['1', '2', '3', '4'],
            [1, 2, 3],
            'Lần kiểm tra i = 4 không thỏa 4 < 4 nên vòng lặp dừng trước khi chạy thân.'
          ),
          number(
            'Trước khi chạy lượt có i = 2, s đang bằng 2. Sau lệnh s = s + i, s bằng bao nhiêu?',
            'giá trị',
            4,
            'Lệnh gán ghi kết quả 2 + 2 trở lại s.'
          ),
          number(
            'Khởi tạo s = 5 rồi cộng từng số 2, 4, 6 vào s. Kết quả cuối cùng là bao nhiêu?',
            'giá trị',
            17,
            'Từ 5 ta lần lượt nhận 7, 11 và 17.'
          ),
          number(
            'Khởi tạo total = 3. Với mỗi n trong [4, 1, 5], gán total = total + n. Giá trị cuối là bao nhiêu?',
            'giá trị',
            13,
            'Cộng lần lượt 4, 1, 5 vào 3 ta được 7, 8 rồi 13.'
          )
        ]
      )
    ]
  },
  {
    id: 'earth',
    title: 'Địa lý qua bản đồ',
    subject: 'Địa lý',
    description:
      'Ước tính khoảng cách thực từ bản đồ và hẹn giờ với bạn bè ở các múi giờ khác nhau.',
    art: 'earth',
    lessons: [
      lesson(
        'map-scale',
        'Đo đường trên bản đồ',
        'Địa lý',
        ['Đọc tỉ lệ bản đồ.', 'Đổi cm sang km.', 'Tính độ dài thực theo tỉ lệ.'],
        [
          choice(
            'Trên bản đồ tỉ lệ 1 : 50 000, đoạn đường dài 6 cm. Chiều dài thực là bao nhiêu?',
            ['300 m', '3 km', '30 km', '300 km'],
            2,
            '6 cm ứng với 6 × 50 000 = 300 000 cm. Chia cho 100 000 được 3 km.',
            { o1: '1 m bằng 100 cm nên 300 000 cm tương ứng với 3 000 m.' }
          ),
          number(
            'Ở tỉ lệ 1 : 50 000, 1 cm trên bản đồ bằng bao nhiêu cm ngoài thực địa?',
            'cm',
            50000,
            'So sánh theo cùng đơn vị. Một đơn vị trên giấy ứng với 50 000 đơn vị thực.'
          ),
          number(
            'Một kilômét bằng bao nhiêu xentimét?',
            'cm',
            100000,
            'Một km có 1 000 m, mỗi mét có 100 cm.'
          ),
          number(
            'Bản đồ tỉ lệ 1 : 200 000 vẽ một đoạn sông dài 4 cm. Đoạn sông dài bao nhiêu km?',
            'km',
            8,
            'Mỗi cm ứng với 2 km. Bốn cm ứng với 8 km.'
          ),
          number(
            'Trên bản đồ 1 : 25 000, hai điểm cách nhau 12 cm. Khoảng cách thực theo đường thẳng là bao nhiêu km?',
            'km',
            3,
            'Lấy 12 × 25 000 = 300 000 cm, tương đương 3 km.'
          )
        ]
      ),
      lesson(
        'time-zones',
        'Hẹn giờ qua múi giờ',
        'Địa lý',
        [
          'Đọc độ lệch so với UTC.',
          'Tính chênh lệch giữa hai múi giờ.',
          'Chuyển giờ địa phương theo hệ 24 giờ.'
        ],
        [
          choice(
            'Ở Hà Nội (UTC+7) đang là 18 giờ. Cùng lúc đó ở Tokyo (UTC+9) là mấy giờ?',
            ['16 giờ', '18 giờ', '20 giờ', '3 giờ hôm sau'],
            3,
            'Tokyo đi trước Hà Nội 9 − 7 = 2 giờ. Cộng 2 vào 18 được 20 giờ.',
            {
              o1: 'Múi UTC+9 có giờ địa phương đi trước UTC+7.',
              o4: 'Hà Nội đã ở UTC+7. Ta chỉ cộng phần chênh lệch.'
            }
          ),
          choice(
            'Đồng hồ tại UTC+9 đi trước hay đi sau đồng hồ UTC?',
            ['Đi trước 9 giờ', 'Đi sau 9 giờ'],
            1,
            'Dấu cộng cho biết số giờ đi trước giờ UTC.'
          ),
          number(
            'UTC+9 và UTC+7 chênh nhau mấy giờ?',
            'giờ',
            2,
            'Hai độ lệch cùng dấu nên lấy 9 − 7 = 2.'
          ),
          number(
            'Một buổi học bắt đầu lúc 14 giờ ở UTC+8. Ở UTC+7 là mấy giờ theo hệ 24 giờ?',
            'giờ',
            13,
            'UTC+7 chậm hơn 1 giờ, nên bắt đầu lúc 13 giờ.'
          ),
          number(
            'Khi tại UTC+2 là 10 giờ thì tại UTC+7 là mấy giờ theo hệ 24 giờ?',
            'giờ',
            15,
            'Múi đích đi trước 7 − 2 = 5 giờ nên lấy 10 + 5 = 15 giờ.'
          )
        ]
      )
    ]
  },
  {
    id: 'books',
    title: 'Đọc hiểu văn bản',
    subject: 'Ngữ văn',
    description: 'Khám phá hình ảnh trong câu văn và tìm chi tiết thật sự nâng đỡ một nhận định.',
    art: 'books',
    lessons: [
      lesson(
        'imagery',
        'Khi đồ vật biết nói',
        'Ngữ văn',
        [
          'Xác định sự vật được miêu tả.',
          'Nhận ra hành động đặc trưng của con người.',
          'Phân biệt nhân hóa với so sánh.'
        ],
        [
          choice(
            '“Đồng hồ nhăn mặt, giục tôi dậy.” Biện pháp tu từ nào nổi bật trong câu?',
            ['So sánh', 'Nhân hóa', 'Điệp từ'],
            2,
            'Đồng hồ được gán nét mặt và hành động như người. “Nhăn mặt” và “giục” khiến giờ thức dậy có vẻ cấp bách.',
            {
              o1: 'Câu văn không đặt hai sự vật cạnh nhau để chỉ ra nét giống nhau.',
              o3: 'Không có từ nào được lặp để nhấn mạnh.'
            }
          ),
          choice(
            'Trong câu “Đồng hồ nhăn mặt, giục tôi dậy”, ai hoặc vật gì đang nhăn mặt?',
            ['Tôi', 'Đồng hồ'],
            2,
            'Cả hai hành động “nhăn mặt” và “giục” đều thuộc về đồng hồ trong câu.'
          ),
          choice(
            'Chọn mọi chi tiết gán hành động của người cho chiếc đồng hồ.',
            ['Có kim giờ', 'Nhăn mặt', 'Giục tôi dậy', 'Chạy bằng pin'],
            [2, 3],
            'Nhăn mặt và giục giã là cách con người biểu lộ thái độ. Kim giờ và pin là đặc điểm của đồ vật.'
          ),
          choice(
            'Câu nào dùng nhân hóa?',
            ['Mặt hồ phẳng như gương.', 'Mặt hồ im lặng nghe mưa kể chuyện.', 'Nước hồ trong vắt.'],
            2,
            'Hồ biết lắng nghe và mưa biết kể chuyện. So sánh “như gương” thuộc câu khác.'
          ),
          choice(
            'Chọn mọi câu có nhân hóa.',
            [
              'Đèn đường cúi đầu chào khách.',
              'Sân trường rộng như một quảng trường.',
              'Chiếc cặp nằm trên bàn.',
              'Trang vở thì thầm nhắc tôi viết tiếp.'
            ],
            [1, 4],
            'Cúi chào và thì thầm nhắc nhở gợi cách con người giao tiếp. “Nằm trên bàn” chỉ vị trí thông thường của chiếc cặp.'
          )
        ]
      ),
      lesson(
        'evidence',
        'Tìm bằng chứng trong câu chuyện',
        'Ngữ văn',
        [
          'Nhận ra chi tiết được kể trực tiếp.',
          'Phân biệt suy luận và phỏng đoán.',
          'Chọn bằng chứng sát nhất với nhận định.'
        ],
        [
          choice(
            '“Sắp đến lượt phát biểu, Vy siết chặt tờ giấy. Cô hít sâu ba lần rồi mới bước lên.” Nhận định nào có cơ sở nhất?',
            ['Vy đang hồi hộp.', 'Vy quên bài ở nhà.', 'Vy đã đoạt giải.', 'Vy đang giận bạn.'],
            1,
            'Siết tờ giấy và hít sâu ngay trước khi phát biểu đều phù hợp với tâm trạng hồi hộp. Các nhận định khác cần thêm dữ kiện.'
          ),
          choice(
            'Đoạn văn kể trực tiếp những chi tiết nào về Vy trước khi phát biểu?',
            ['Siết chặt tờ giấy', 'Khóc', 'Hít sâu ba lần', 'Bỏ về'],
            [1, 3],
            'Chỉ động tác siết giấy và hít sâu có trong lời kể.'
          ),
          choice(
            'Nhận xét “Vy hồi hộp” thuộc loại nào?',
            ['Lời Vy nói trực tiếp', 'Suy luận dựa trên hành động', 'Thông báo kết quả cuộc thi'],
            2,
            'Người kể chỉ mô tả cử chỉ. Người đọc dựa vào cử chỉ và hoàn cảnh để suy ra cảm xúc.'
          ),
          choice(
            '“Minh nghe tiếng xe ngoài cổng, chạy ra, rồi lại trở vào ngồi cạnh cửa sổ. Cậu nhìn đồng hồ lần thứ tư.” Điều gì hợp lý nhất?',
            ['Minh đang chờ ai đó.', 'Minh ghét tiếng xe.', 'Minh vừa đánh mất đồng hồ.'],
            1,
            'Chạy ra khi nghe xe và liên tục xem giờ cùng gợi tâm trạng chờ đợi. Đoạn văn chưa cho biết Minh đợi ai.'
          ),
          choice(
            '“Trước khi rời lớp, An xếp lại ghế bị lệch, nhặt mẩu giấy dưới gầm bàn rồi tắt đèn.” Nhận định nào sát nhất?',
            ['An là lớp trưởng.', 'An vừa bị phạt.', 'An quan tâm tới không gian chung.'],
            3,
            'Cả ba việc đều giúp giữ gìn lớp học. Đoạn văn không nói đến chức vụ hoặc lý do An phải làm những việc này.'
          )
        ]
      )
    ]
  }
];
