// 通用魔术符定义—增强代码可读性
export const START = 1; // 启用
export const STOP = 0; // 禁用
export const ADD = 0; // 新增
export const EDIT = 1; // 编辑
export const DETAIL = 2; // 详情

export const regular_zw_yw_sz_fh_kg = /^[\u4e00-\u9fa5a-zA-Z0-9\p{P}\p{S}\s]+$/u; // 仅限制输入中文、英文、数字、所有符号、空格
export const regular_zw_yw_sz_fh = /^[\u4e00-\u9fa5a-zA-Z0-9\p{P}\p{S}]+$/u; // 仅限制输入中文、英文、数字、所有符号
export const regular_zw_yw_sz_fh2 = /^[\u4e00-\u9fa5a-zA-Z0-9.,;:'"?!@#$%^&*()_+=-\[\]{}<>\/\\|`~]+$/; // 仅限制输入中文、英文、数字、所有符号
export const regular_zw_yw_sz = /^[\u4e00-\u9fa5a-zA-Z0-9]+$/u; // 仅限制输入中文、英文、数字
export const regular_yw_sz_fh = /^[a-zA-Z0-9\p{P}]+$/u; // 仅限制输入英文、数字、符号
export const regular_yw_sz_fh2 = /^[a-zA-Z0-9.,;:'"?!@#$%^&*()_+=-\[\]{}<>\/\\|`~]+$/; // 仅限制输入英文、数字、符号
export const regular_yw_sz = /^[a-zA-Z0-9]+$/; // 仅限制输入英文、数字
export const regular_sz = /^[0-9]+$/; // 仅限输入数字
export const regular_yw_sz_kh_dg = /^[a-zA-Z0-9()\-]+$/; // 仅限输入英文数字+括号+短杠
export const regular_yw_sz_dg = /^[a-zA-Z0-9\-]+$/; // 仅限输入英文数字+括号+短杠
export const regular_ip = /^(\d{1,3}\.){3}\d{1,3}$/; // ip格式校验
export const regular_mobile = /^[1][3,4,5,7,8,9][0-9]{9}$/; // 手机号校验
export const identification = /^\d{17}(\d|X|x)$/ // 身份证号校验
export const str_rule1 = /^[\u4e00-\u9fa5a-zA-Z0-9_\-@()]+$/; //校验一个字符串是否仅包含中文字符、英文字母、数字、下划线（_）、短划线（-）、at 符号（@）以及英文圆括号（()）
export const str_rule2 = /^[a-zA-Z0-9_\-@()]+$/; // 校验一个字符串是否仅包含英文字母、数字、下划线（_）、短划线（-）、at 符号（@）以及英文圆括号（()）
export const str_rule3 = /^[\u4e00-\u9fa5a-zA-Z0-9_\-@()]{2,30}$/; //校验一个字符串是否2-30个字符且仅包含中文字符、英文字母、数字、下划线（_）、短划线（-）、at 符号（@）以及英文圆括号（()）
export const str_rule4 = /^[a-zA-Z0-9_\-@()]{4,64}$/; // 校验一个字符串是否4-64个字符且仅包含英文字母、数字、下划线（_）、短划线（-）、at 符号（@）以及英文圆括号（()）

// 备案-审核状态
export const filingReviewStatus = [
  { label: '待审核', data: 'READY_APPROVE' },
  { label: '审核通过', data: 'PASS' },
  { label: '审核拒绝', data: 'REJECT' }
]
// 备案-客户来源
export const filingClientSource = [
  { label: '服务商', data: 'provider' },
  { label: '机构', data: 'bank' }
]
// 是否本系统租户
export const isThisSysAirport = [
  { label: '是', data: true },
  { label: '否', data: false }
]
// 用户性别
export const sex = [
  { label: '男', data: 0 },
  { label: '女', data: 1 }
]