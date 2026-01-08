/**
 * 客户站点
 *
 * @url /org/clientStations
 * */

module.exports = {
  code: 0,
  msg: 'success',
  data: {
    result: [
      {
        name: '中国农业银行',
        id: '001',
        children: [
          {
            id: '1213',
            name: '嘉兴分行',
            children: [{ name: '银行网点1', id: '131121' }, { name: '银行网点2', id: '143254' }]
          },
          {
            id: '12314',
            name: '绍兴分行',
            children: [{ name: '银行网点3', id: '457657' }, { name: '银行网点4', id: '678678' }]
          },
          {
            id: '142534',
            name: '杭州分行',
            children: [{ name: '银行网点5', id: '123434' }, { name: '银行网点6', id: '765432' }]
          }
        ]
      },
      {
        name: '中国工商银行',
        id: '002',
        children: [
          {
            id: '0021',
            name: '温州分行',
            children: [
              { name: '银行网点1', id: '00211' },
              { name: '银行网点2', id: '00213' },
              { name: '银行网点3', id: '00214' }
            ]
          },
          {
            id: '0022',
            name: '湖州分行',
            children: [{ name: '银行网点4', id: '00221' }, { name: '银行网点5', id: '00222' }]
          },
          {
            id: '0023',
            name: '衢州分行',
            children: [{ name: '银行网点6', id: '00231' }, { name: '银行网点7', id: '00232' }]
          }
        ]
      }
    ]
  }
}
