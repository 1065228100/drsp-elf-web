import dayjs from 'dayjs'

// 根据后缀名判断是否是为符合条件的文件
export function fileTypeCheck(fileTypeList, filename) {
  // console.log("filename", filename);
  return fileTypeList.indexOf(filename.substr(filename.lastIndexOf('.'))) != -1
}

// 判断是否是空值
export function isEmpty(value) {
  return (
    value === '' ||
    value === null ||
    value === undefined ||
    (typeof value === 'object' && Object.keys(value).length === 0)
  )
}

// 递归函数来查找指定的 ref
export function findRef(refName, refs) {
  // 首先在当前层级查找
  if (refs[refName]) {
    return refs[refName]
  }

  // 如果当前层级没有找到，则遍历所有ref并递归查找
  for (let key in refs) {
    if (refs[key] && refs[key].$refs) {
      let found = findRef(refName, refs[key].$refs)
      if (found) {
        return found
      }
    }
  }

  // 如果没有找到，返回null
  return null
}

export function formatter(row, column, cellValue) {
  // 特别处理值为 0 的情况
  if (cellValue === 0) {
    return 0
  }
  // 处理空值、null 或 undefined
  if (!cellValue) {
    return '--'
  }
  return cellValue
}
// 格式化年月日
export const formatterDate = (row, column, cellValue, format) => {
  if (cellValue) {
    return dayjs(+cellValue).format('YYYY-MM-DD')
  }
  return '--'
}
// 格式化年月日
export const formatterDateTime = (row, column, cellValue, format) => {
  if (cellValue) {
    return dayjs(+cellValue).format('YYYY-MM-DD HH:mm:ss')
  }
  return '--'
}
