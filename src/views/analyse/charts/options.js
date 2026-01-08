export const colors = ['#5470C6', '#FAC858', '#92CC76', '#C180FF']

export const pieOptions = (pieData, label, pieRange) => {
  const ratioList = []
  pieData.forEach(item => {
    item.newRatio = parseInt(((item.ratio.toFixed(2)) * 100).toFixed(0))
    ratioList.push(item.newRatio)
  })
  const ratioTotal = eval(ratioList.join("+"));
  const diffNum = 100 - ratioTotal
  if (diffNum > 0) {
    for (let i = 0; i < diffNum; i++) {
      pieData[i].newRatio = pieData[i].newRatio + 1
    }
  }
  let datas = pieData.map((x) => {
    return {
      name: x.orderTypeName,
      value: x.orderNum
    }
  })
  let selectedData = {}
  for (let i = 0; i < datas.length; i++) {
    selectedData[datas[i].name] = datas[i].value > 0
  }
  return {
    tooltip: {
      trigger: 'item',
      backgroundColor: '#365e6a',
      borderColor: 'rgba(0,0,0,0)',
      textStyle: { color: '#fff' }
    },
    legend: {
      // x: 'center',
      // y: 'center',
      // center: ['40%', '50%'],
      // padding: [0, 0, 50, 50],
      left: '55%',
      top: '10%',
      show: true,
      orient: 'vertical',
      itemHeight: 12,
      itemWidth: 12,
      icon: 'circle',
      data: datas,
      selectedMode: false,
      selected: selectedData,
      itemGap: 30,
      formatter: (e) => {
        var ratio = 0,
          value = 0
        if (pieData.length > 0) {
          pieData.forEach((ele) => {
            if (e == ele.orderTypeName) {
              ratio = ele.newRatio
              value = ele.orderNum
            }
          })
        }
        let arr = [`${e}:  ${value}  ${ratio}%`]
        // let arr = ['{a|' + e + '：' + '}', '{b|' + '%}', '{c|' + value + '个}']
        return arr.join(' ')
      },
      textStyle: {
        //图例文字的样式
        rich: {
          a: {
            height: 40,
            width: 50,
            align: 'left',
            fontSize: 12
          },
          b: {
            height: 40,
            width: 40,
            align: 'right',
            fontSize: 12
          },
          c: {
            height: 40,
            minWidth: 50,
            align: 'right',
            fontSize: 12
          }
        }
      }
    },
    color: colors,
    series: [
      {
        name: label,
        type: 'pie',
        radius: pieRange,
        avoidLabelOverlap: true,
        itemStyle: {
          borderColor: 'rgba(255,255,255,0)',
          borderWidth: 2
        },
        center: ['30%', '45%'],
        labelLine: {
          show: false,
          length: 15,
          length2: 40,
          show: true,
          color: '#00ffff',
          fontSize: 15
        },
        label: {
          show: false,
          formatter: function (params) {
            let percent = 0
            let total = 0
            for (let i = 0; i < datas.length; i++) {
              total += datas[i].value
            }
            percent = ((params.value / (total || 1)) * 100).toFixed(0)
            if (params.name !== '') {
              let name = params.name.length > 10 ? group(params.name, params.name.length / 2).join('\n') : params.name
              return name + '\n\n' + params.value + ' (' + percent + '%)'
            }
            return ''
          },
          fontSize: 13,
          position: 'outside',
          padding: [0, -40, 0, -30]
        },
        data: datas
      }
    ]
  }
}

function group(string, step) {
  let r = []
  for (let i = 0, len = string.length; i < len; i += step) {
    r.push(string.substr(i, i + step))
  }
  return r
}