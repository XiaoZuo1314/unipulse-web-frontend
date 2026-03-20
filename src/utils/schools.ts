// 学校数据类型
export interface School {
  id: string
  name: string
  province: string
}

// 中国主要高校列表
export const schools: School[] = [
  // 北京
  { id: '1', name: '北京大学', province: '北京' },
  { id: '2', name: '清华大学', province: '北京' },
  { id: '3', name: '中国人民大学', province: '北京' },
  { id: '4', name: '北京航空航天大学', province: '北京' },
  { id: '5', name: '北京理工大学', province: '北京' },
  { id: '6', name: '北京师范大学', province: '北京' },
  { id: '7', name: '中国农业大学', province: '北京' },
  { id: '8', name: '北京科技大学', province: '北京' },
  { id: '9', name: '北京邮电大学', province: '北京' },
  { id: '10', name: '中央财经大学', province: '北京' },
  { id: '11', name: '对外经济贸易大学', province: '北京' },
  { id: '12', name: '北京外国语大学', province: '北京' },
  { id: '13', name: '中国传媒大学', province: '北京' },
  { id: '14', name: '北京交通大学', province: '北京' },
  { id: '15', name: '北京工业大学', province: '北京' },

  // 上海
  { id: '16', name: '复旦大学', province: '上海' },
  { id: '17', name: '上海交通大学', province: '上海' },
  { id: '18', name: '同济大学', province: '上海' },
  { id: '19', name: '华东师范大学', province: '上海' },
  { id: '20', name: '上海财经大学', province: '上海' },
  { id: '21', name: '上海外国语大学', province: '上海' },
  { id: '22', name: '华东理工大学', province: '上海' },
  { id: '23', name: '东华大学', province: '上海' },
  { id: '24', name: '上海大学', province: '上海' },

  // 广东
  { id: '25', name: '中山大学', province: '广东' },
  { id: '26', name: '华南理工大学', province: '广东' },
  { id: '27', name: '暨南大学', province: '广东' },
  { id: '28', name: '深圳大学', province: '广东' },
  { id: '29', name: '南方科技大学', province: '广东' },
  { id: '30', name: '广州大学', province: '广东' },
  { id: '31', name: '广东工业大学', province: '广东' },

  // 江苏
  { id: '32', name: '南京大学', province: '江苏' },
  { id: '33', name: '东南大学', province: '江苏' },
  { id: '34', name: '南京航空航天大学', province: '江苏' },
  { id: '35', name: '南京理工大学', province: '江苏' },
  { id: '36', name: '苏州大学', province: '江苏' },
  { id: '37', name: '中国矿业大学', province: '江苏' },
  { id: '38', name: '南京师范大学', province: '江苏' },
  { id: '39', name: '江南大学', province: '江苏' },

  // 浙江
  { id: '40', name: '浙江大学', province: '浙江' },
  { id: '41', name: '浙江工业大学', province: '浙江' },
  { id: '42', name: '浙江师范大学', province: '浙江' },
  { id: '43', name: '宁波大学', province: '浙江' },
  { id: '44', name: '杭州电子科技大学', province: '浙江' },

  // 四川
  { id: '45', name: '四川大学', province: '四川' },
  { id: '46', name: '电子科技大学', province: '四川' },
  { id: '47', name: '西南交通大学', province: '四川' },
  { id: '48', name: '西南财经大学', province: '四川' },

  // 湖北
  { id: '49', name: '武汉大学', province: '湖北' },
  { id: '50', name: '华中科技大学', province: '湖北' },
  { id: '51', name: '武汉理工大学', province: '湖北' },
  { id: '52', name: '华中师范大学', province: '湖北' },
  { id: '53', name: '中南财经政法大学', province: '湖北' },

  // 陕西
  { id: '54', name: '西安交通大学', province: '陕西' },
  { id: '55', name: '西北工业大学', province: '陕西' },
  { id: '56', name: '西安电子科技大学', province: '陕西' },
  { id: '57', name: '西北农林科技大学', province: '陕西' },
  { id: '58', name: '陕西师范大学', province: '陕西' },

  // 湖南
  { id: '59', name: '中南大学', province: '湖南' },
  { id: '60', name: '湖南大学', province: '湖南' },
  { id: '61', name: '国防科技大学', province: '湖南' },
  { id: '62', name: '湖南师范大学', province: '湖南' },

  // 天津
  { id: '63', name: '南开大学', province: '天津' },
  { id: '64', name: '天津大学', province: '天津' },
  { id: '65', name: '天津医科大学', province: '天津' },

  // 黑龙江
  { id: '66', name: '哈尔滨工业大学', province: '黑龙江' },
  { id: '67', name: '哈尔滨工程大学', province: '黑龙江' },
  { id: '68', name: '东北林业大学', province: '黑龙江' },

  // 吉林
  { id: '69', name: '吉林大学', province: '吉林' },
  { id: '70', name: '东北师范大学', province: '吉林' },
  { id: '71', name: '延边大学', province: '吉林' },

  // 辽宁
  { id: '72', name: '大连理工大学', province: '辽宁' },
  { id: '73', name: '东北大学', province: '辽宁' },
  { id: '74', name: '辽宁大学', province: '辽宁' },

  // 山东
  { id: '75', name: '山东大学', province: '山东' },
  { id: '76', name: '中国海洋大学', province: '山东' },
  { id: '77', name: '中国石油大学(华东)', province: '山东' },
  { id: '78', name: '青岛大学', province: '山东' },

  // 福建
  { id: '79', name: '厦门大学', province: '福建' },
  { id: '80', name: '福州大学', province: '福建' },
  { id: '81', name: '福建师范大学', province: '福建' },

  // 安徽
  { id: '82', name: '中国科学技术大学', province: '安徽' },
  { id: '83', name: '合肥工业大学', province: '安徽' },
  { id: '84', name: '安徽大学', province: '安徽' },

  // 重庆
  { id: '85', name: '重庆大学', province: '重庆' },
  { id: '86', name: '西南大学', province: '重庆' },

  // 河南
  { id: '87', name: '郑州大学', province: '河南' },
  { id: '88', name: '河南大学', province: '河南' },

  // 河北
  { id: '89', name: '河北工业大学', province: '河北' },

  // 江西
  { id: '90', name: '南昌大学', province: '江西' },

  // 云南
  { id: '91', name: '云南大学', province: '云南' },

  // 贵州
  { id: '92', name: '贵州大学', province: '贵州' },

  // 广西（南宁市高校）
  { id: '93', name: '广西大学', province: '广西' },
  { id: '93-1', name: '广西民族大学', province: '广西' },
  { id: '93-2', name: '广西医科大学', province: '广西' },
  { id: '93-3', name: '广西中医药大学', province: '广西' },
  { id: '93-4', name: '广西艺术学院', province: '广西' },
  { id: '93-5', name: '广西财经学院', province: '广西' },
  { id: '93-6', name: '南宁师范大学', province: '广西' },
  { id: '93-7', name: '广西警察学院', province: '广西' },
  { id: '93-8', name: '南宁学院', province: '广西' },
  { id: '93-9', name: '广西外国语学院', province: '广西' },
  { id: '93-10', name: '广西农业职业技术大学', province: '广西' },
  { id: '93-11', name: '广西机电职业技术学院', province: '广西' },
  { id: '93-12', name: '广西建设职业技术学院', province: '广西' },
  { id: '93-13', name: '广西职业技术学院', province: '广西' },
  { id: '93-14', name: '广西交通职业技术学院', province: '广西' },
  { id: '93-15', name: '广西水利电力职业技术学院', province: '广西' },

  // 甘肃
  { id: '94', name: '兰州大学', province: '甘肃' },

  // 新疆
  { id: '95', name: '新疆大学', province: '新疆' },

  // 海南
  { id: '96', name: '海南大学', province: '海南' },

  // 宁夏
  { id: '97', name: '宁夏大学', province: '宁夏' },

  // 青海
  { id: '98', name: '青海大学', province: '青海' },

  // 西藏
  { id: '99', name: '西藏大学', province: '西藏' },

  // 内蒙古
  { id: '100', name: '内蒙古大学', province: '内蒙古' },

  // 山西
  { id: '101', name: '山西大学', province: '山西' },
  { id: '102', name: '太原理工大学', province: '山西' },

  // 香港
  { id: '103', name: '香港大学', province: '香港' },
  { id: '104', name: '香港中文大学', province: '香港' },
  { id: '105', name: '香港科技大学', province: '香港' },

  // 澳门
  { id: '106', name: '澳门大学', province: '澳门' },

  // 台湾
  { id: '107', name: '台湾大学', province: '台湾' },
  { id: '108', name: '清华大学(台湾)', province: '台湾' },
]

// 按省份分组
export const schoolsByProvince = schools.reduce(
  (acc, school) => {
    if (!acc[school.province]) {
      acc[school.province] = []
    }
    acc[school.province].push(school)
    return acc
  },
  {} as Record<string, School[]>,
)

// 省份列表（按拼音排序）
export const provinces = Object.keys(schoolsByProvince).sort((a, b) => a.localeCompare(b, 'zh-CN'))
