//日工单趋势折线图配置表
const workDailyOrder = {
  tooltip: {
    trigger: 'axis',
    // color: '#fff',
    // backgroundColor: 'rgba(27,28,27,1)'
  },
  legend: {
    icon: 'rect',
    data: [],
    type: 'scroll',
    // data: ['绍兴区域', '温州区域', '嘉兴市区',]
  },
  xAxis: {
    type: 'category',
    data: []
    // data: ['7.1', '7.2', '7.3', '7.4', '7.5', '7.6', '7.7', '7.8', '7.9', '7.10', '7.11']
  },
  yAxis: {
    type: 'value'
  },
  series: [
    // {
    //   name: '绍兴区域',
    //   data: [820, 932, 901, 934, 190, 130, 320, 420, 520, 820, 620],
    //   type: 'line',
    //   smooth: true
    // },
  ]
}

const workOrderPieOptions = {
  tooltip: {
    trigger: 'item'
  },
  legend: {
    // orient: 'vertical',
    // left: 'bottom',
    type: 'scroll',
    top: 40,
  },
  label: {
    formatter: (e) => {
      const { name, value, percent } = e
      return `${name} ${value}\n ${percent}%`
    }
  },
  series: [
    {
      type: 'pie',
      radius: ['40%', '55%'],
      // radius: '50%',
      data: [],
      emphasis: {
        itemStyle: {
          shadowBlur: 10,
          shadowOffsetX: 0,
          shadowColor: 'rgba(0, 0, 0, 0.5)'
        }
      }
    }
  ]
}

const regWorkOrderOptions = (data, total) => {
  let yLabel = data.map((x) => {
    return `${x.name}`
  })
  let yData = data.map((x) => {
    return x.num
  })
  const scrollLength = 18
  let endValue = 100; //这里一定要注意不显示滚动条的时候一定要把滚动条结束位置设置一下，不然会有bug
  if (data.length > scrollLength) {
    //this.xData是横轴的数据，通过后台动态获取的
    endValue = (scrollLength / data.length) * 100;
  }
  return {
    color: '#719DF7',
    grid: {
      left: '5%',
      right: '10%',
      bottom: '10%',
      top: '10%',
      containLabel: true
    },
    dataZoom: [
      {
        type: "slider",
        show: false,
        realtime: true, // 拖动时，是否实时更新系列的视图
        startValue: 0,
        endValue,
        width: 1,
        // orient: 'vertical', // 设置横向还是纵向, 但是官方不太建议如此使用，建议使用 yAxisIndex 具体指明
        yAxisIndex: [0, 1], // 控制y轴滚动对象
        fillerColor: "#0093ff", // 滚动条颜色
        borderColor: "rgba(17, 100, 210, 0.12)",
        backgroundColor: "#cfcfcf", //两边未选中的滑动条区域的颜色
        handleSize: 0, // 两边手柄尺寸
        showDataShadow: false, //是否显示数据阴影 默认auto
        showDetail: false, // 拖拽时是否展示滚动条两侧的文字
        zoomLock: true,
        // filterMode: 'none',
        moveHandleStyle: {
          opacity: 0,
        },
      },
      {
        type: "inside",
        startValue: 0,
        endValue,
        minValueSpan: 3,
        yAxisIndex: [0],
        zoomOnMouseWheel: false, // 关闭滚轮缩放
        moveOnMouseWheel: true, // 开启滚轮平移
        moveOnMouseMove: true, // 鼠标移动能触发数据窗口平移
      },
    ],
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'none'
      },
      formatter: function (params) {
        return (
          params[0].name + "<br/>" +
          "<span style='display:inline-block;margin-right:5px;border-radius:10px;width:9px;height:9px;background-color:#719DF7'></span>" +
          "单量：" + params[0].value
        )
      }
    },
    xAxis: {
      show: true,
      type: 'value',
      axisLabel: {
        show: true,
        margin: 15,
        textStyle: {
          color: 'rgba(0, 0, 0, 0.45)',
          fontSize: 12,
          fontFamily: 'PingFang SC'
        }
      },
      axisTick: {
        show: false
      },
      axisLine: {
        show: false
      }
    },
    yAxis: {
      type: 'category',
      inverse: true,
      axisLabel: {
        show: true,
        margin: 15,
        textStyle: {
          color: 'rgba(0, 0, 0, 0.45)',
          fontSize: 14,
          fontFamily: 'PingFang SC'
        },
        interval: 0,
        formatter: (e) => {
          if (e.length > 7) {
            e = e.substr(0, 6) + '...'
          }
          return e
        }
      },
      splitLine: {
        show: false
      },
      axisTick: {
        show: false
      },
      axisLine: {
        show: true,
        lineStyle: {
          color: '#E8E8E8'
        }
      },
      data: yLabel,
    },
    series: [
      {
        name: '数据',
        type: 'bar',
        color: '#4086FF',
        zlevel: 1,
        barWidth: 8,
        data: yData,
        showBackground: false,
        label: {
          normal: {
            show: false
          }
        },
        itemStyle: {
          emphasis: {
            barBorderRadius: 4
          },
          normal: {
            barBorderRadius: 4
          }
        },
      }
    ]
  }
}
///工程项目管理 - 工单占比信息echats配置
const engineeringProjectPieOptions = {
  // tooltip: {
  //   trigger: 'item'
  // },
  legend: {
    type: 'scroll',
    orient: 'vertical',
    right: 5,
    top: 5,
    bottom: 0,
    // data: data.legendData
  },
  series: [
    {
      type: 'pie',
      // radius: ['40%', '55%'],
      radius: '50%',
      data: [],
      emphasis: {
        itemStyle: {
          shadowBlur: 10,
          shadowOffsetX: 0,
          shadowColor: 'rgba(0, 0, 0, 0.5)'
        }
      },
      label: {
        // position: 'inside',
        formatter: function (params) {
          const str = `${params.name} ${params.value}\n(${params.data.proportion}%)`
          return str
        }
        // formatter: "{b} {c}\n({d}%)"
      },
    }
  ]
}
export default {
  workDailyOrder,
  workOrderPieOptions,
  regWorkOrderOptions,
  engineeringProjectPieOptions,
}