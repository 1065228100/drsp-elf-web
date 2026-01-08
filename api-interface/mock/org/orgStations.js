/**
 * 组织站点
 *
 * @url /org/orgStations
 * */

module.exports = {
  code: 0,
  msg: 'success',
  data: {
    result: [
      {
        label: '浙江亿视电子科技有限公司',
        id: '001',
        children: [
          {
            id: '1213',
            label: '嘉兴网点',
            children: [{ label: '网点1', id: '131121' }, { label: '网点2', id: '143254' }]
          },
          {
            id: '12314',
            label: '绍兴网点',
            children: [{ label: '网点3', id: '457657' }, { label: '网点4', id: '678678' }]
          },
          {
            id: '142534',
            label: '杭州网点',
            children: [{ label: '网点5', id: '123434' }, { label: '网点6', id: '765432' }]
          }
        ]
      }
    ]
  }
}
