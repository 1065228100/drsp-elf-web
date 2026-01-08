/**
 * 判断值是否严格等于 0，'0'，0.00，或 '0.00'
 * 排除 null、undefined、空字符串、空格字符串、布尔值等无效情况
 * @param {*} value - 待判断的值
 * @returns {Boolean} - 是否满足条件
 */
export function isZero(value) {
  // 排除 null、undefined、布尔值、空字符串、空格字符串
  if (
    value === null ||
    value === undefined ||
    typeof value === 'boolean' ||
    (typeof value === 'string' && value.trim() === '')
  ) {
    return false
  }

  // 转换为数值并比较
  return Number(value) === 0
}
