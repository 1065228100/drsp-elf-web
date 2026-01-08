// 图表配置工具方法

/**
 * 获取基础图例样式配置
 */
const getBaseLegendStyle = () => ({
  type: 'scroll',
  orient: 'vertical',
  right: '5%',
  top: 'middle',
  itemWidth: 10,
  itemHeight: 10,
  icon: 'circle',
  pageButtonPosition: 'end',
  pageButtonGap: 5,
  pageButtonItemGap: 5
})

/**
 * 获取基础文本样式配置
 */
const getBaseTextStyle = () => ({
  color: '#666',
  fontSize: 12,
  padding: [0, 0, 0, 8],
  rich: {
    name: {
      // 最小宽度
      width: 100,
      color: '#666'
    },
    value: {
      width: 45,
      align: 'right',
      color: '#333',
      fontWeight: 'bold'
    },
    percent: {
      width: 50,
      align: 'right',
      color: '#666',
      fontWeight: 'bold'
    }
  }
})

/**
 * 获取渐变色配置
 * @param {Array} colors 渐变色数组
 */
const getGradient = (colors) => ({
  type: 'linear',
  x: 0,
  y: 0,
  x2: 0,
  y2: 1,
  colorStops: [
    { offset: 0, color: colors[0] },
    { offset: 1, color: colors[1] }
  ]
})

/**
 * 获取饼图配置
 * @param {Array} data 饼图数据
 */
export const getPieChartOptions = (data) => {
  return {
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c}台 ({d}%)'
    },
    legend: {
      ...getBaseLegendStyle(),
      textStyle: getBaseTextStyle(),
      formatter: (name) => {
        const target = data.find((item) => item.name === name)
        if (target) {
          if (name.length > 10) {
            name = name.slice(0, 10) + '...'
          }
          return `{name|${name}}{value|${target.value}台}{percent|${target.percentage}%}`
        }
        return name
      }
    },
    series: [
      {
        name: '设备类型',
        type: 'pie',
        radius: ['40%', '60%'],
        center: ['35%', '50%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 4,
          borderColor: '#fff',
          borderWidth: 2
        },
        label: { show: false },
        emphasis: {
          label: {
            show: true,
            fontSize: '14',
            fontWeight: 'bold'
          }
        },
        labelLine: { show: false },
        data: data
      }
    ],
    color: ['#4B7BE5', '#59BFC1', '#FFB980', '#6395F9', '#975FE5']
  }
}

/**
 * 获取柱状图配置
 * @param {Array} data 柱状图数据
 */
export const getBarChartOptions = (data) => {
  return {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' }
    },
    legend: {
      data: ['工单数', '设备数'],
      top: 10,
      textStyle: { color: '#666' }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '15%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: data.map((item) => item.productName),
      axisLine: {
        lineStyle: { color: '#E0E6F1' }
      },
      axisTick: { alignWithLabel: true },
      axisLabel: {
        color: '#666',
        interval: 0,
        rotate: 30
      }
    },
    yAxis: [
      {
        type: 'value',
        name: '数量',
        min: 0,
        interval: 25,
        axisLine: { show: false },
        axisTick: { show: false },
        splitLine: {
          lineStyle: {
            type: 'dashed',
            color: '#E0E6F1'
          }
        }
      }
    ],
    series: [
      {
        name: '工单数',
        type: 'bar',
        barWidth: '10%',
        data: data.map((item) => item.orderNum || 0),
        itemStyle: {
          color: getGradient(['#4B7BE5', '#6395F9'])
        }
      },
      {
        name: '设备数',
        type: 'bar',
        barWidth: '10%',
        data: data.map((item) => item.distinctNum || 0),
        itemStyle: {
          color: getGradient(['#59BFC1', '#4ECDB6'])
        }
      }
    ]
  }
}
