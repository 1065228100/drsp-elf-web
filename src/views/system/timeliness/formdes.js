import utils from '@/utils'

export const keyToLabel = (k, a) => {
  const _a = a.find((i) => i.key == k)
  return _a ? _a.label : '--'
}
export const orderPriorityList = [
  { key: 'NORMAL', label: '一般', color: 'blue' },
  { key: 'HIGH', label: '重要', color: '#8400FF' },
  { key: 'URGENT', label: '紧急', color: 'red' }
]

export const timelinesstableRules = [
  { label: '工单状态', prop: 'label', slot: true, width: 180 },
  { label: 'SLA目标设置', prop: 'responseTime', slot: true, width: 210 },
  { label: '设置条件', prop: 'remindTime', slot: true, width: 210 },
  { label: '是否推送', prop: 'pushFlag', slot: true, width: 100 },
  { label: '', prop: 'tip', slot: true, width: 400 }
]

export const OrderStatus = {
  READY_REPLY: {
    label: '待回复',
    key: 'READY_REPLY',
    query: 'ready_reply',
    acceptFilter: true,
    color: '#2D95FF',
    tagBack: '#E6F7FF',
    slaText: '回复',
    tip: `<p>响应时间：从客户报修到服务商回复的时间；</p><p>响应处理人：有相关权限的派单人员；</p>`
  },
  READY_DISPATCH: {
    label: '待派单、已退单',
    key: 'READY_DISPATCH',
    query: 'ready_dispatch',
    acceptFilter: true,
    color: '#702BD0',
    tagBack: '#F8F0FF',
    slaText: '抢单',
    tip: `<p>响应时间：从服务商回复到工程师抢单的时间；或从区域经理建单到工程师抢单的时间；</p><p>响应处理人：有相关权限的派单人员；</p>`
  },
  READY_ACCEPT: {
    label: '待接单',
    key: 'READY_ACCEPT',
    query: 'ready_accept',
    color: '#26C6C6',
    tagBack: '#E7FFFB',
    slaText: '接单',
    tip: `<p>响应时间：从区域经理派单到工程师接单的时间；</p><p>响应处理人：指定的工程师</p>`
  },
  READY_REACH: {
    label: '待到达',
    key: 'READY_REACH',
    query: 'ready_reach',
    color: '#FA561C',
    tagBack: '#FFE2E8',
    slaText: '到达',
    tip: `<p>响应时间：从工程师接单到网点签到的时间；</p><p>响应处理人：接单的工程师</p>`
  },
  HANG: {
    label: '挂起中',
    key: 'HANG',
    query: 'hang',
    color: '#0578c4',
    tagBack: '#D6EEFF',
    slaText: '恢复',
    tip: `<p>响应时间：从工程师挂起到恢复工单的时间；</p><p>响应处理人：挂起的工程师</p>`
  },
  READY_COMPLETE: {
    label: '待完工',
    key: 'READY_COMPLETE',
    query: 'ready_complete',
    color: '#F42D38',
    tagBack: '#FEdFdF',
    slaText: '完工',
    tip: `<p>响应时间：从工程师签到到完成工单的时间；</p><p>响应处理人：签到的工程师</p>`
  },
  BACK: {
    label: '已退单',
    key: 'BACK',
    query: 'back',
    acceptFilter: true,
    color: '#FA561C',
    tagBack: '#FFE2E8',
    tip: `<p>响应时间：从服务商回复到工程师抢单的时间；或从区域经理建单到工程师抢单的时间；</p><p>响应处理人：有相关权限的派单人员；</p>`
  },
  CLOSE: {
    label: '已关单',
    key: 'CLOSE',
    query: 'close',
    color: '#057877',
    tagBack: '#D6EEFF'
  },
  READY_APPROVE: {
    label: '待审核',
    key: 'READY_APPROVE',
    query: 'ready_approve',
    color: '#283593',
    tagBack: '#ECEFF1',
    slaText: '审核',
    tip: `<p>响应时间：从工程师完工到区域经理审核的时间；</p><p>响应处理人：有相关权限的派单人员</p>`
  },
  FINISH: {
    label: '已完工',
    key: 'FINISH',
    query: 'finish',
    color: '#51C318',
    tagBack: '#F6FFEE',
    slaText: '验收',
    tip: `<p>响应时间：从区域经理审核通过到客户验收的时间；</p><p>响应处理人：客户端报修人员</p>`
  },
  CANCEL: {
    label: '已取消',
    key: 'CANCEL',
    query: 'cancel',
    color: '#057877',
    tagBack: '#D6EEFF'
  },
  DISCARD: {
    label: '已作废',
    key: 'DISCARD',
    query: 'DISCARD',
    color: '#057877',
    tagBack: '#D6EEFF'
  },
  READY_COMMENT: {
    label: '已作废',
    key: 'DISCARD',
    query: 'DISCARD',
    color: '#057877',
    tagBack: '#D6EEFF'
  }
}
