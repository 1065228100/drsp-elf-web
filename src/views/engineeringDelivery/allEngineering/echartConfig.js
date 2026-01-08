let data = [
  { value: 18, name: '姓名姓名1' },
  { value: 10, name: '姓名姓名2' },
  { value: 10, name: '姓名姓名3' },
  { value: 10, name: '姓名姓名4' },
  { value: 10, name: '姓名姓名5' },
  { value: 18, name: '姓名姓名6' },
  { value: 10, name: '姓名姓名7' },
  { value: 10, name: '姓名姓名8' },
]
// 环饼图
export function getHuanOptions(dataList) {
  let legendData = (dataList && dataList.map((item) => item.name)) || []
  return {
    title: {
      text: '工单占比', // 图表标题
      left: 'center', // 标题位置，居中
    },
    tooltip: {
      trigger: 'item', // 设置提示框的触发类型，这里是 item，即数据项图形触发。
      formatter: '{a} <br/>{b} : {c} ({d}%)', // 提示框内容格式，{a}：系列名称，{b}：数据项名称，{c}：数据项值，{d}：百分比
    },
    legend: {
      orient: 'vertical', // 图例排列方式，竖直排列
      left: 'right', // 设置图例的位置，这里是靠左对齐。
      data: legendData,
      // data: ['姓名姓名1', '姓名姓名2', '姓名姓名3', '姓名姓名4', '姓名姓名5', '姓名姓名6', '姓名姓名7', '姓名姓名8']
    },
    series: [
      {
        name: '工单占比', // 系列名称，这里是“工单占比”。
        type: 'pie', // 图表类型，这里是 pie，即饼图。
        radius: ['30%', '60%'], // 饼图的半径，数组的第一个值是内半径，第二个值是外半径。
        avoidLabelOverlap: true, // 是否启用防止标签重叠策略，这里设置为 false。
        label: {
          // 标签设置
          show: true, // 是否显示标签
          position: 'outside', // 标签的位置，这里设置为 outside，即饼图外部。
          formatter: function (data) {
            let a = data.name
            let b = data.data.allocationRatio
            let c = `${a} (${b}%)`
            return c
          },
        },
        labelLine: {
          // 标签引导线设置
          show: true, // 是否显示标签引导线，这里设置为 true。
        },
        data: dataList || [],
      },
    ],
    // color: generateRandomColors(dataList),
    // color: [
    //   '#038A72',
    //   '#08D79A',
    //   '#693CFF',
    //   '#8A66FF',
    //   '#1A60BA',
    //   '#85BBFF',
    //   '#4DB9FF',
    //   '#207DF5',
    //   '#FF754D',
    //   '#FFC456',
    // ],
  }
}

function generateRandomColors(dataList) {
  // 输入验证：确保 dataList 是数组
  if (!Array.isArray(dataList)) {
    throw new TypeError('Expected an array for dataList')
  }

  // 确定需要生成的颜色数量
  const count = dataList.length

  // 如果需要的颜色数量为0，直接返回空数组，避免后续不必要的操作
  if (count === 0) {
    return []
  }

  // 使用Set来确保生成的颜色唯一（如果需要）
  // 注意：如果不需要颜色唯一，可以跳过这一部分，直接使用Array生成
  const colors = new Set()
  while (colors.size < count) {
    // 生成0到16777215之间的随机整数
    const randomColor = Math.floor(Math.random() * 16777216)
    // 转换为16进制字符串，并确保长度为6位，不足则补零
    const colorHex = randomColor.toString(16).padStart(6, '0')
    colors.add(`#${colorHex}`)
  }

  // 将Set转换为Array，以便返回
  return Array.from(colors)
}
