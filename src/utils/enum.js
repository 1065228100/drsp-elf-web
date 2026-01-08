/*
 * @Descripttion: 此文件是应用于全项目需要使用的枚举值
 * @Author: hehua
 * @Date: 2023-08-01 15:06:52
 * @LastEditors: JPF
 * @LastEditTime: 2024-11-21 14:20:27
 */

export const orderTypeList = [
  {
    label: '全部',
    key: ''
  },
  {
    label: '维修单',
    key: '1'
  },
  {
    label: '工程单',
    key: '2'
  },
  {
    label: '巡检单',
    key: '3'
  },
  {
    label: '事项单',
    key: '4'
  },
  {
    label: '值守单',
    key: '5'
  }
]
export const customerTypeList = [
  // {
  //   label: '金智云鼎客户',
  //   key: 'bank'
  // },
  {
    label: '本地客户',
    key: 'provider'
  }
]

// 结算中心-收款单类型
export const receiptTypeList = {
  0: { label: '待对账', color: '#ffa96b' },
  1: { label: '待审定', color: '#ff984d' },
  2: { label: '待开票', color: '#00b388' },
  3: { label: '待付款', color: '#00cc9b' },
  4: { label: '已收款', color: '#0e9978' },
  5: { label: '审定退回', color: '#9a531f' },
  6: { label: '核算退回', color: '#406180' },

  // 状态：0-待对账、1-待审定、2-待开票、3-待付款、4-已收款 、5-审定退回
  待对账: { label: '待对账', color: '#ffa96b' },
  待审定: { label: '待审定', color: '#ff984d' },
  待开票: { label: '待开票', color: '#00b388' },
  待付款: { label: '待付款', color: '#00cc9b' },
  已收款: { label: '已收款', color: '#0e9978' },
  审定退回: { label: '审定退回', color: '#9a531f' }
}
// 结算中心-收款单流程
export const receiptTypeFlowList = {
  /**
   * - CREATE: 创建
   * - RECONCILIATION: 对账
   * - APPROVE: 审定
   * - REJECT: 驳回
   * - INVOICE: 开票
   * - PAYMENT: 付款
   */
  CREATE: { label: '创建', key: '创建' },
  RECONCILIATION: { label: '对账', key: '对账' },
  APPROVE: { label: '审定', key: '审定' },
  REJECT: { label: '驳回', key: '驳回' },
  INVOICE: { label: '开票', key: '开票' },
  PAYMENT: { label: '付款', key: '付款' }
}

// 工单状态枚举
export const transferOrderStatusList = {
  READY_ALLOCATION: { label: '待分配', color: '#1890ff' },
  BACK: { label: '已退回', color: '#1770ff' },
  READY_ACCEPTANCE: { label: '待领用', color: '#ff7509' },
  FINISH: { label: '已完成', color: '#09a965' },
  /**
   * 重新分配
   */
  REALLOCATION: { label: '重新分配', color: '#09a965' },
  /**
   * 重新申请
   */
  REAPPLY: { label: '重新申请', color: '#09a965' },
  READY_CONFIRM: { label: '待确认', color: '#F98A0C' }
}
// 申请:APPLY 退回:BACK 分配:ALLOCATION 领用:ACCEPTANCE
export const transferOrderStatusFlowList = {
  APPLY: { label: '申请', key: '申请' },
  BACK: { label: '退回', key: '退回' },
  ALLOCATION: { label: '分配', key: '分配' },
  ACCEPTANCE: { label: '领用', key: '领用' },
  /**
   * 重新分配
   */
  REALLOCATION: { label: '重新分配', key: '重新分配' },
  REAPPLY: { label: '重新申请', key: '重新申请' },
  READY_CONFIRM: { label: '待确认', key: '待确认' }
}
/**
 * 众包订单状态
 *  DRAFT("DRAFT", "草稿"),
 *  READY_APPROVE("READY_APPROVE", "待审核"),
 *  PUBLISHING("PUBLISHING", "发布中"),
 *  APPLIED("APPLIED", "已申请"),
 *  TERMINATION("TERMINATION", "已终止"),
 *  COOPERATION("COOPERATION", "已合作"),
 *  CLOSE("CLOSE", "已关闭"),
 *  REJECTED("REJECTED", "已驳回"),
 *  DELIVER("DELIVER", "交付中"),
 *  READY_COMPLETE_APPROVE("READY_COMPLETE_APPROVE", "待完工审核"),
 *  READY_SETTLE_APPROVE("READY_SETTLE_APPROVE", "待结算审核"),
 *  FINISH("FINISH", "已完成"),
 */
export const crowdSourcingOrderStatusMap = {
  DRAFT: { label: '草稿', key: 'DRAFT', color: '#8c8c8c', backgroundColor: '#f7f7f7' },
  READY_APPROVE: { label: '待审核', key: 'READY_APPROVE', color: '#1890ff', backgroundColor: '#e6f7ff' },
  PUBLISHING: { label: '发布中', key: 'PUBLISHING', color: '#fa8c16', backgroundColor: '#fff7e6' },
  APPLIED: { label: '已申请', key: 'APPLIED', color: '#13c2c2', backgroundColor: '#e6fffb' },
  TERMINATION: { label: '已终止', key: 'TERMINATION', color: '#cf1322', backgroundColor: '#fff1f0' },
  COOPERATION: { label: '已合作', key: 'COOPERATION', color: '#52c41a', backgroundColor: '#f6ffed' },
  CLOSE: { label: '已关闭', key: 'CLOSE', color: '#8c8c8c', backgroundColor: '#f7f7f7' },
  REJECTED: { label: '已驳回', key: 'REJECTED', color: '#f5222d', backgroundColor: '#fff1f0' },
  DELIVER: { label: '交付中', key: 'DELIVER', color: '#722ed1', backgroundColor: '#f9f0ff' },
  READY_COMPLETE_APPROVE: {
    label: '待完工审核',
    key: 'READY_COMPLETE_APPROVE',
    color: '#2f54eb',
    backgroundColor: '#f0f5ff'
  },
  READY_SETTLE_APPROVE: {
    label: '待结算审核',
    key: 'READY_SETTLE_APPROVE',
    color: '#1d39c4',
    backgroundColor: '#f0f5ff'
  },
  FINISH: { label: '已完成', key: 'FINISH', color: '#389e0d', backgroundColor: '#f6ffed' }
}
// 生产采购流程状态map
export const purchaseOrderStatusMap = {
  READY_APPROVE: {
    label: '待审核',
    key: 'READY_APPROVE',
    color: '#1890ff',
    backgroundColor: '#e6f7ff'
  },
  REJECT: {
    label: '已拒绝',
    key: 'REJECT',
    color: '#f5222d',
    backgroundColor: '#fff1f0'
  },
  REVOKE: {
    label: '已撤销',
    key: 'REVOKE',
    color: '#fa8c16',
    backgroundColor: '#fff7e6'
  },
  FINISH: {
    label: '已完成',
    key: 'FINISH',
    color: '#0EACA1',
    backgroundColor: '#E7F5F4'
  },
  CANCEL: {
    label: '已取消',
    key: 'CANCEL',
    color: '#8c8c8c',
    backgroundColor: '#f7f7f7'
  }
}
// 生产采购单状态 map
export const productionPurchaseOrderStatusMap = {
  NOT_EFFECT: {
    label: '未生效',
    key: 'NOT_EFFECT',
    color: '#8c8c8c',
    backgroundColor: '#f7f7f7'
  },
  NOT_STOCK: {
    label: '未入库',
    key: 'NOT_STOCK',
    color: '#fa8c16',
    backgroundColor: '#fff7e6'
  },
  PART_STOCK: {
    label: '部分入库',
    key: 'PART_STOCK',
    color: '#1890ff',
    backgroundColor: '#e6f7ff'
  },
  ALL_STOCK: {
    label: '全部入库',
    key: 'ALL_STOCK',
    color: '#0EACA1',
    backgroundColor: '#E7F5F4'
  }
}

// 3.1.3 flowStatusMap
export const flowStatusMap = {
  READY_APPROVE: {
    label: '待审核',
    key: 'READY_APPROVE',
    color: '#1890ff',
    backgroundColor: '#e6f7ff'
  },
  READY_APPLY: {
    label: '待申领',
    key: 'READY_APPLY',
    color: '#fa8c16',
    backgroundColor: '#fff7e6'
  },
  IN_APPLY: {
    label: '申领中',
    key: 'IN_APPLY',
    color: '#1890ff',
    backgroundColor: '#e6f7ff'
  },
  READY_CONFIRM: {
    label: '待确认',
    key: 'READY_CONFIRM',
    color: '#722ed1',
    backgroundColor: '#f9f0ff'
  },
  READY_STOCK_OUT: {
    label: '待出库',
    key: 'READY_STOCK_OUT',
    color: '#13c2c2',
    backgroundColor: '#e6fffb'
  },
  READY_RECEIVE: {
    label: '待领用',
    key: 'READY_RECEIVE',
    color: '#2f54eb',
    backgroundColor: '#f0f5ff'
  },
  BACK: {
    label: '已退回',
    key: 'BACK',
    color: '#f5222d',
    backgroundColor: '#fff1f0'
  },
  FINISH: {
    label: '已完成',
    key: 'FINISH',
    color: '#0EACA1',
    backgroundColor: '#E7F5F4'
  },
  CLOSE: {
    label: '已关单',
    key: 'CLOSE',
    color: '#8c8c8c',
    backgroundColor: '#f7f7f7'
  },
  REJECT: {
    label: '已拒绝',
    key: 'REJECT',
    color: '#f5222d',
    backgroundColor: '#fff1f0'
  },
  REVOKE: {
    label: '已撤销',
    key: 'REVOKE',
    color: '#fa8c16',
    backgroundColor: '#fff7e6'
  },
  CANCEL: {
    label: '已取消',
    key: 'CANCEL',
    color: '#8c8c8c',
    backgroundColor: '#f7f7f7'
  }
}

export const crowdSourcingOrderStatusList = Object.values(crowdSourcingOrderStatusMap)
// 我的申请状态map
export const allpyStatusMap = {
  APPLIED: { label: '已申请', key: 'APPLIED', color: '#13c2c2', backgroundColor: '#e6fffb' },
  COOPERATION: { label: '已合作', key: 'COOPERATION', color: '#52c41a', backgroundColor: '#f6ffed' },
  CLOSE: { label: '已关闭', key: 'CLOSE', color: '#8c8c8c', backgroundColor: '#f7f7f7' }
}
// 我的申请状态list
export const allpyStatusList = Object.values(allpyStatusMap)
// 众包管理状态map
export const managementStatusMap = {
  DELIVER: { label: '交付中', key: 'DELIVER', color: '#722ed1', backgroundColor: '#f9f0ff' },
  READY_COMPLETE_APPROVE: {
    label: '待完工审核',
    key: 'READY_COMPLETE_APPROVE',
    color: '#2f54eb',
    backgroundColor: '#f0f5ff'
  },
  READY_SETTLE_APPROVE: {
    label: '待结算审核',
    key: 'READY_SETTLE_APPROVE',
    color: '#1d39c4',
    backgroundColor: '#f0f5ff'
  },
  FINISH: { label: '已完成', key: 'FINISH', color: '#389e0d', backgroundColor: '#f6ffed' }
}
// 众包管理状态list
export const managementStatusList = Object.values(managementStatusMap)

export const myPublishedStatusMap = {
  DRAFT: { label: '草稿', key: 'DRAFT', color: '#8c8c8c', backgroundColor: '#f7f7f7' },
  READY_APPROVE: { label: '待审核', key: 'READY_APPROVE', color: '#1890ff', backgroundColor: '#e6f7ff' },
  PUBLISHING: { label: '发布中', key: 'PUBLISHING', color: '#fa8c16', backgroundColor: '#fff7e6' },
  // APPLIED: { label: '已申请', key: 'APPLIED', color: '#13c2c2', backgroundColor: '#e6fffb' },
  TERMINATION: { label: '已终止', key: 'TERMINATION', color: '#cf1322', backgroundColor: '#fff1f0' },
  COOPERATION: { label: '已合作', key: 'COOPERATION', color: '#52c41a', backgroundColor: '#f6ffed' },
  CLOSE: { label: '已关闭', key: 'CLOSE', color: '#8c8c8c', backgroundColor: '#f7f7f7' },
  REJECTED: { label: '已驳回', key: 'REJECTED', color: '#f5222d', backgroundColor: '#fff1f0' },
  DELIVER: { label: '交付中', key: 'DELIVER', color: '#722ed1', backgroundColor: '#f9f0ff' },
  READY_COMPLETE_APPROVE: {
    label: '待完工审核',
    key: 'READY_COMPLETE_APPROVE',
    color: '#2f54eb',
    backgroundColor: '#f0f5ff'
  },
  READY_SETTLE_APPROVE: {
    label: '待结算审核',
    key: 'READY_SETTLE_APPROVE',
    color: '#1d39c4',
    backgroundColor: '#f0f5ff'
  },
  FINISH: { label: '已完成', key: 'FINISH', color: '#389e0d', backgroundColor: '#f6ffed' }
}
export const myPublishedStatuslist = Object.values(myPublishedStatusMap)

// 修订状态list
/**
 * READY_REVISE 待修订
 * READY_REVISE_APPROVE 待修订审核
 * REJECTED 已驳回
 * REVISED 已修订
 */
export const reviseStatusList = [
  { label: '待修订', key: 'READY_REVISE' },
  { label: '待修订审核', key: 'READY_REVISE_APPROVE' },
  { label: '已驳回', key: 'REJECTED' },
  { label: '已修订', key: 'REVISED' }
]

/**
 * 订单状态标签配置（用于全局 OrderStatusTag 组件）
 * 包含所有订单状态，包括维修特有状态
 */
export const orderStatusTagMap = {
  // 维修特有状态
  READY_CONFIRM: { label: '待确认', color: '#1915D3' },
  REJECTED: { label: '已驳回', color: '#057877' },
  READY_REPLY: { label: '待回复', color: '#1915D3' },
  // 通用状态
  READY_DISPATCH: { label: '待派单', color: '#F4A126' },
  CANCEL: { label: '已取消', color: '#644ABA' },
  READY_ACCEPT: { label: '待接单', color: '#FF8C41' },
  BACK: { label: '已退单', color: '#FA561C' },
  READY_TO_GO: { label: '待出发', color: '#67c23a' },
  READY_REACH: { label: '待到达', color: '#EF55DC' },
  READY_COMPLETE: { label: '待完工', color: '#007BFF' },
  HANG: { label: '挂起中', color: '#A800ED' },
  READY_ACCEPTANCE: { label: '待验收', color: '#67c23a' },
  READY_APPROVE: { label: '待审核', color: '#00B2EC' },
  FINISH: { label: '已完工', color: '#0EACA1' },
  DISCARD: { label: '已作废', color: '#6D6D8F' },
  CLOSE: { label: '已关单', color: '#666666' }
}
