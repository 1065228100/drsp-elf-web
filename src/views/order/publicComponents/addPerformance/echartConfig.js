// 环饼图
export function getHuanOptions(dataList) {
  let legendData = (dataList && dataList.map((item) => item.name)) || []
  return {
    title: {
      text: '', // 图表标题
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
        name: '', // 系列名称，这里是“工单占比”。
        type: 'pie', // 图表类型，这里是 pie，即饼图。
        radius: ['30%', '60%'], // 饼图的半径，数组的第一个值是内半径，第二个值是外半径。
        avoidLabelOverlap: true, // 是否启用防止标签重叠策略，这里设置为 false。
        label: {
          // 标签设置
          show: true, // 是否显示标签
          position: 'outside', // 标签的位置，这里设置为 outside，即饼图外部。
          // formatter: '{b} ({d}%)', // 标签的内容格式，这里是 {b} ({d}%)，即数据项名称和百分比。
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

